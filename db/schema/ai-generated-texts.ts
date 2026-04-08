import {
  pgTable,
  uuid,
  text,
  timestamp,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenants'
import { vehicles } from './vehicles'

export const aiGeneratedTexts = pgTable('ai_generated_texts', {
  id: uuid('id').primaryKey().defaultRandom(),
  vehicleId: uuid('vehicle_id')
    .notNull()
    .references(() => vehicles.id, { onDelete: 'cascade' }),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  platform: text('platform').notNull(), // 'instagram' | 'olx' | 'whatsapp'
  text: text('text').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const aiGeneratedTextsRelations = relations(aiGeneratedTexts, ({ one }) => ({
  vehicle: one(vehicles, {
    fields: [aiGeneratedTexts.vehicleId],
    references: [vehicles.id],
  }),
  tenant: one(tenants, {
    fields: [aiGeneratedTexts.tenantId],
    references: [tenants.id],
  }),
}))
