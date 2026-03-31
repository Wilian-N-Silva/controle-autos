import type { InferSelectModel } from 'drizzle-orm'
import type { analyticsEvents } from '@/db/schema/analytics-events'

export type AnalyticsEvent = InferSelectModel<typeof analyticsEvents>
export type AnalyticsEventType = AnalyticsEvent['eventType']
