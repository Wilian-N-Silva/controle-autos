'use server'

import { track } from '@/lib/analytics/track'

export async function trackWhatsAppClick(
  tenantId: string,
  vehicleId: string | null,
) {
  await track({
    tenantId,
    eventType: 'whatsapp_click',
    vehicleId,
    metadata: { cta: 'whatsapp' },
  })
}

export async function trackPhoneClick(
  tenantId: string,
  vehicleId: string | null,
) {
  await track({
    tenantId,
    eventType: 'phone_click',
    vehicleId,
    metadata: { cta: 'phone' },
  })
}
