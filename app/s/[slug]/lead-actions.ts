'use server'

import { db } from '@/db'
import { leads } from '@/db/schema'
import { track } from '@/lib/analytics/track'
import { leadFormSchema } from '@/lib/schemas/lead'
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

  return { success: true as const }
}
