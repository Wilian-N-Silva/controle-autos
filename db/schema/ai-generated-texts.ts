import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  real,
  numeric,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenants'
import { vehicles } from './vehicles'
import { user } from './auth-schema'
import { aiGenerationKindEnum } from './enums'

export const aiGeneratedTexts = pgTable('ai_generated_texts', {
  id: uuid('id').primaryKey().defaultRandom(),
  vehicleId: uuid('vehicle_id')
    .notNull()
    .references(() => vehicles.id, { onDelete: 'cascade' }),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').references(() => user.id, { onDelete: 'set null' }),
  kind: aiGenerationKindEnum('kind').notNull().default('post'),
  platform: text('platform'),
  text: text('text').notNull(),
  model: text('model'),
  temperature: real('temperature'),
  maxTokens: integer('max_tokens'),
  promptVersion: text('prompt_version'),
  angle: text('angle'),
  tokensInput: integer('tokens_input'),
  tokensOutput: integer('tokens_output'),
  latencyMs: integer('latency_ms'),
  costUsd: numeric('cost_usd', { precision: 12, scale: 6 }),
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
  user: one(user, {
    fields: [aiGeneratedTexts.userId],
    references: [user.id],
  }),
}))
