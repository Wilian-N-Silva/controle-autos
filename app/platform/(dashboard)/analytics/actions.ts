'use server'

import { db } from '@/db'
import { analyticsEvents } from '@/db/schema'
import { vehicles } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { eq, and, gte, isNotNull, sql } from 'drizzle-orm'
import type {
  AnalyticsPeriod,
  AnalyticsSummary,
  AnalyticsData,
  TopVehicle,
  TopReferrer,
  UtmEntry,
  DeviceEntry,
} from '@/types'

export async function getAnalyticsData(
  days: AnalyticsPeriod,
): Promise<AnalyticsData> {
  const { tenant } = await getTenant()
  const cutoff = new Date(Date.now() - days * 86_400_000)
  const tenantFilter = eq(analyticsEvents.tenantId, tenant.id)
  const dateFilter = gte(analyticsEvents.createdAt, cutoff)
  const base = and(tenantFilter, dateFilter)

  const [summaryRows, topVehicles, topReferrers, utmBreakdown, deviceBreakdown] =
    await Promise.all([
      // 1. Summary counts by event type
      db
        .select({
          eventType: analyticsEvents.eventType,
          count: sql<number>`count(*)::int`,
        })
        .from(analyticsEvents)
        .where(base)
        .groupBy(analyticsEvents.eventType),

      // 2. Top 5 vehicles by views
      db
        .select({
          vehicleId: analyticsEvents.vehicleId,
          title: vehicles.title,
          count: sql<number>`count(*)::int`,
        })
        .from(analyticsEvents)
        .innerJoin(vehicles, eq(analyticsEvents.vehicleId, vehicles.id))
        .where(
          and(base, eq(analyticsEvents.eventType, 'vehicle_view'), isNotNull(analyticsEvents.vehicleId)),
        )
        .groupBy(analyticsEvents.vehicleId, vehicles.title)
        .orderBy(sql`count(*) desc`)
        .limit(5),

      // 3. Top 5 referrers
      db
        .select({
          referrer: analyticsEvents.referrer,
          count: sql<number>`count(*)::int`,
        })
        .from(analyticsEvents)
        .where(and(base, isNotNull(analyticsEvents.referrer)))
        .groupBy(analyticsEvents.referrer)
        .orderBy(sql`count(*) desc`)
        .limit(5),

      // 4. UTM breakdown
      db
        .select({
          utmSource: analyticsEvents.utmSource,
          utmCampaign: analyticsEvents.utmCampaign,
          count: sql<number>`count(*)::int`,
        })
        .from(analyticsEvents)
        .where(and(base, isNotNull(analyticsEvents.utmSource)))
        .groupBy(analyticsEvents.utmSource, analyticsEvents.utmCampaign)
        .orderBy(sql`count(*) desc`)
        .limit(10),

      // 5. Device breakdown
      db
        .select({
          deviceType: analyticsEvents.deviceType,
          count: sql<number>`count(*)::int`,
        })
        .from(analyticsEvents)
        .where(and(base, isNotNull(analyticsEvents.deviceType)))
        .groupBy(analyticsEvents.deviceType)
        .orderBy(sql`count(*) desc`),
    ])

  const summary: AnalyticsSummary = {
    storeViews: 0,
    vehicleViews: 0,
    whatsappClicks: 0,
    phoneClicks: 0,
    leadSubmissions: 0,
    shortLinkVisits: 0,
  }

  const eventMap: Record<string, keyof AnalyticsSummary> = {
    store_view: 'storeViews',
    vehicle_view: 'vehicleViews',
    whatsapp_click: 'whatsappClicks',
    phone_click: 'phoneClicks',
    lead_submit: 'leadSubmissions',
    short_link_visit: 'shortLinkVisits',
  }

  for (const row of summaryRows) {
    const key = eventMap[row.eventType]
    if (key) summary[key] = row.count
  }

  return {
    summary,
    topVehicles: topVehicles as TopVehicle[],
    topReferrers: topReferrers as TopReferrer[],
    utmBreakdown: utmBreakdown as UtmEntry[],
    deviceBreakdown: deviceBreakdown as DeviceEntry[],
  }
}
