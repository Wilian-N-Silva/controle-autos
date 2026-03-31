import { pgTable, uuid, text, jsonb, timestamp } from 'drizzle-orm/pg-core'
import { tenants } from './tenants'

export const vehiclePlateQueries = pgTable('vehicle_plate_queries', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  plate: text('plate').notNull(),
  provider: text('provider').notNull().default('apiplacas'),
  rawPayload: jsonb('raw_payload'),
  status: text('status').notNull().default('success'), // success | error | partial
  detectedMissingFields: jsonb('detected_missing_fields'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})
