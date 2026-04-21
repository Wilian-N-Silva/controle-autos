import {
  pgTable,
  uuid,
  text,
  jsonb,
  timestamp,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenants'

export const billingEvents = pgTable('billing_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').references(() => tenants.id, {
    onDelete: 'cascade',
  }),
  provider: text('provider').notNull().default('asaas'),
  eventId: text('event_id').notNull().unique(),
  eventType: text('event_type').notNull(),
  asaasPaymentId: text('asaas_payment_id'),
  asaasSubscriptionId: text('asaas_subscription_id'),
  statusBefore: text('status_before'),
  statusAfter: text('status_after'),
  payload: jsonb('payload').notNull(),
  processedAt: timestamp('processed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const billingEventsRelations = relations(billingEvents, ({ one }) => ({
  tenant: one(tenants, {
    fields: [billingEvents.tenantId],
    references: [tenants.id],
  }),
}))
