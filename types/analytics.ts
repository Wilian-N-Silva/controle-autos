import type { InferSelectModel } from 'drizzle-orm'
import type { analyticsEvents } from '@/db/schema/analytics-events'

export type AnalyticsEvent = InferSelectModel<typeof analyticsEvents>
export type AnalyticsEventType = AnalyticsEvent['eventType']

export type AnalyticsPeriod = 7 | 30 | 90

export type AnalyticsSummary = {
  storeViews: number
  vehicleViews: number
  whatsappClicks: number
  phoneClicks: number
  leadSubmissions: number
  shortLinkVisits: number
}

export type TopVehicle = { vehicleId: string; title: string; count: number }
export type TopReferrer = { referrer: string; count: number }
export type UtmEntry = { utmSource: string; utmCampaign: string | null; count: number }
export type DeviceEntry = { deviceType: string; count: number }

export type AnalyticsData = {
  summary: AnalyticsSummary
  topVehicles: TopVehicle[]
  topReferrers: TopReferrer[]
  utmBreakdown: UtmEntry[]
  deviceBreakdown: DeviceEntry[]
}
