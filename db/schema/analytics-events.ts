import {
  pgTable,
  uuid,
  text,
  jsonb,
  timestamp,
  index,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenants'
import { vehicles } from './vehicles'
import { analyticsEventTypeEnum } from './enums'

export const analyticsEvents = pgTable('analytics_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  vehicleId: uuid('vehicle_id').references(() => vehicles.id, {
    onDelete: 'set null',
  }),
  eventType: analyticsEventTypeEnum('event_type').notNull(),
  sessionId: text('session_id').notNull(),
  path: text('path'),
  referrer: text('referrer'),
  utmSource: text('utm_source'),
  utmMedium: text('utm_medium'),
  utmCampaign: text('utm_campaign'),
  utmContent: text('utm_content'),
  utmTerm: text('utm_term'),
  deviceType: text('device_type'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
}, (table) => [
  index('idx_ae_tenant_created').on(table.tenantId, table.createdAt),
  index('idx_ae_tenant_event_type').on(table.tenantId, table.eventType),
])

export const analyticsEventsRelations = relations(analyticsEvents, ({ one }) => ({
  tenant: one(tenants, {
    fields: [analyticsEvents.tenantId],
    references: [tenants.id],
  }),
  vehicle: one(vehicles, {
    fields: [analyticsEvents.vehicleId],
    references: [vehicles.id],
  }),
}))
