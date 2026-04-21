import { db } from '@/db'
import { analyticsEvents } from '@/db/schema'
import { cookies } from 'next/headers'
import type { AnalyticsEventType } from '@/types/analytics'

type TrackParams = {
  tenantId: string
  eventType: AnalyticsEventType
  vehicleId?: string | null
  path?: string
  metadata?: Record<string, unknown>
}

export async function track(params: TrackParams): Promise<void> {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get('_ca_sid')?.value ?? 'unknown'
    const referrer = cookieStore.get('_ca_ref')?.value ?? null
    const deviceType = cookieStore.get('_ca_dev')?.value ?? null
    const utmRaw = cookieStore.get('_ca_utm')?.value

    let utm: Record<string, string> = {}
    if (utmRaw) {
      try {
        utm = JSON.parse(utmRaw)
      } catch {}
    }

    await db.insert(analyticsEvents).values({
      tenantId: params.tenantId,
      vehicleId: params.vehicleId ?? null,
      eventType: params.eventType,
      sessionId,
      path: params.path ?? null,
      referrer,
      utmSource: utm.utm_source ?? null,
      utmMedium: utm.utm_medium ?? null,
      utmCampaign: utm.utm_campaign ?? null,
      utmContent: utm.utm_content ?? null,
      utmTerm: utm.utm_term ?? null,
      deviceType,
      metadata: params.metadata ?? null,
    })
  } catch (error) {
    console.error('[analytics] track error:', error)
  }
}
