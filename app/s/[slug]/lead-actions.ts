'use server'

import { db } from '@/db'
import { leads, tenants, vehicles } from '@/db/schema'
import { track } from '@/lib/analytics/track'
import { leadFormSchema } from '@/lib/schemas/lead'
import { createNotification } from '@/lib/notifications'
import { sendLeadNotification } from '@/lib/resend/send-lead-notification'
import { eq } from 'drizzle-orm'
import { cookies } from 'next/headers'

type SubmitLeadInput = {
  tenantId: string
  vehicleId?: string
  formData: {
    name: string
    phone: string
    email?: string
    message?: string
  }
}

export async function submitLead(input: SubmitLeadInput) {
  // Block lead creation for demo stores
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, input.tenantId),
    columns: { isDemo: true },
  })
  if (tenant?.isDemo) {
    return { success: true as const } // Silently succeed without saving
  }

  const parsed = leadFormSchema.safeParse(input.formData)
  if (!parsed.success) {
    return { success: false as const, errors: parsed.error.flatten().fieldErrors }
  }

  const cookieStore = await cookies()
  const utmRaw = cookieStore.get('_ca_utm')?.value
  let utm: Record<string, string> = {}
  if (utmRaw) {
    try {
      utm = JSON.parse(utmRaw)
    } catch {}
  }

  const [lead] = await db
    .insert(leads)
    .values({
      tenantId: input.tenantId,
      vehicleId: input.vehicleId ?? null,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      message: parsed.data.message || null,
      source: 'form',
      utmSource: utm.utm_source ?? null,
      utmMedium: utm.utm_medium ?? null,
      utmCampaign: utm.utm_campaign ?? null,
    })
    .returning({ id: leads.id })

  track({
    tenantId: input.tenantId,
    eventType: 'lead_submit',
    vehicleId: input.vehicleId ?? null,
    metadata: { leadId: lead.id },
  })

  // Fire notifications asynchronously — don't block the form response
  notifyTenantOfLead({
    tenantId: input.tenantId,
    vehicleId: input.vehicleId ?? null,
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
      where: eq(vehicles.id, input.vehicleId),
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
