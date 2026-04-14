'use server'

import { db } from '@/db'
import { leads, tenants, vehicles } from '@/db/schema'
import { track } from '@/lib/analytics/track'
import { leadFormSchema } from '@/lib/schemas/lead'
import {
  enforcePublicActionRateLimit,
  getPublicClientContext,
  isLikelyAutomatedLeadSubmission,
} from '@/lib/security/public-abuse'
import { logSecurityEvent } from '@/lib/security/audit'
import { isStorefrontAvailable } from '@/lib/entitlements/storefront'
import { createNotification } from '@/lib/notifications'
import { sendLeadNotification } from '@/lib/resend/send-lead-notification'
import { and, eq, inArray } from 'drizzle-orm'
import { cookies } from 'next/headers'

type SubmitLeadInput = {
  slug: string
  vehicleId?: string
  formData: {
    name: string
    phone: string
    email?: string
    message?: string
    website?: string
    startedAt?: number
  }
}

export async function submitLead(input: SubmitLeadInput) {
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.slug, input.slug),
  })

  if (!tenant) {
    return { success: false as const, errors: { name: ['Loja nao encontrada'] } }
  }

  // Block lead creation for demo stores
  if (tenant.isDemo) {
    return { success: true as const } // Silently succeed without saving
  }

  // Block leads for unavailable storefronts (expired trial, canceled subscription)
  if (!isStorefrontAvailable(tenant)) {
    return { success: false as const, errors: { form: ['Esta loja esta temporariamente indisponivel.'] } }
  }

  if (
    isLikelyAutomatedLeadSubmission({
      honeypot: input.formData.website,
      startedAt: input.formData.startedAt,
    })
  ) {
    await logSecurityEvent('public_action_blocked', {
      action: 'lead_submit',
      tenantId: tenant.id,
      tenantSlug: input.slug,
      reason: input.formData.website?.trim() ? 'honeypot' : 'form_fill_too_fast',
      vehicleId: input.vehicleId ?? null,
    })
    return { success: true as const }
  }

  const publicClientContext = await getPublicClientContext()

  const parsed = leadFormSchema.safeParse(input.formData)
  if (!parsed.success) {
    return { success: false as const, errors: parsed.error.flatten().fieldErrors }
  }

  const rateLimit = await enforcePublicActionRateLimit(
    'lead_submit',
    tenant.id,
    publicClientContext,
  )
  if (!rateLimit.allowed) {
    await logSecurityEvent('public_action_blocked', {
      action: 'lead_submit',
      tenantId: tenant.id,
      tenantSlug: input.slug,
      reason: 'rate_limit',
      retryAfterSeconds: rateLimit.retryAfterSeconds,
      vehicleId: input.vehicleId ?? null,
      sessionId: publicClientContext.sessionId,
      fingerprintHash: publicClientContext.fingerprintHash,
    })
    return {
      success: false as const,
      errors: {
        form: [
          `Aguarde ${rateLimit.retryAfterSeconds}s antes de enviar outra mensagem.`,
        ],
      },
    }
  }

  const cookieStore = await cookies()
  const utmRaw = cookieStore.get('_ca_utm')?.value
  let utm: Record<string, string> = {}
  if (utmRaw) {
    try {
      utm = JSON.parse(utmRaw)
    } catch {}
  }

  let safeVehicleId: string | null = null
  if (input.vehicleId) {
    const vehicle = await db.query.vehicles.findFirst({
      where: and(
        eq(vehicles.id, input.vehicleId),
        eq(vehicles.tenantId, tenant.id),
        inArray(vehicles.status, ['available', 'reserved']),
      ),
      columns: { id: true },
    })
    safeVehicleId = vehicle?.id ?? null
  }

  const [lead] = await db
    .insert(leads)
    .values({
      tenantId: tenant.id,
      vehicleId: safeVehicleId,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      message: parsed.data.message || null,
      source: 'form',
      utmSource: utm.utm_source ?? null,
      utmMedium: utm.utm_medium ?? null,
      utmCampaign: utm.utm_campaign ?? null,
      metadata: {
        sessionId: publicClientContext.sessionId,
        fingerprintHash: publicClientContext.fingerprintHash,
      },
    })
    .returning({ id: leads.id })

  track({
    tenantId: tenant.id,
    eventType: 'lead_submit',
    vehicleId: safeVehicleId,
    metadata: { leadId: lead.id },
  })

  // Fire notifications asynchronously — don't block the form response
  notifyTenantOfLead({
    tenantId: tenant.id,
    vehicleId: safeVehicleId,
    leadId: lead.id,
    leadName: parsed.data.name,
    leadPhone: parsed.data.phone,
    leadEmail: parsed.data.email || null,
    leadMessage: parsed.data.message || null,
  }).catch(() => {})

  return { success: true as const }
}

async function notifyTenantOfLead(input: {
  tenantId: string
  vehicleId: string | null
  leadId: string
  leadName: string
  leadPhone: string
  leadEmail: string | null
  leadMessage: string | null
}) {
  // Fetch vehicle title if applicable
  let vehicleTitle: string | null = null
  if (input.vehicleId) {
    const vehicle = await db.query.vehicles.findFirst({
      where: and(
        eq(vehicles.id, input.vehicleId),
        eq(vehicles.tenantId, input.tenantId),
      ),
      columns: { title: true },
    })
    vehicleTitle = vehicle?.title ?? null
  }

  // Create in-app notification
  const title = vehicleTitle
    ? `Novo lead: ${input.leadName} — ${vehicleTitle}`
    : `Novo lead: ${input.leadName}`

  await createNotification({
    tenantId: input.tenantId,
    type: 'new_lead',
    title,
    body: input.leadMessage || input.leadPhone,
    href: '/leads',
  })

  // Send email notification if tenant has email configured
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, input.tenantId),
    columns: { email: true },
  })

  if (tenant?.email) {
    const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN || 'app.localhost:3000'
    const protocol = appDomain.includes('localhost') ? 'http' : 'https'

    await sendLeadNotification({
      to: tenant.email,
      leadName: input.leadName,
      leadPhone: input.leadPhone,
      leadEmail: input.leadEmail,
      leadMessage: input.leadMessage,
      vehicleTitle,
      dashboardUrl: `${protocol}://${appDomain}/leads`,
    })
  }
}
