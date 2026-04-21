import {
  pgTable,
  uuid,
  integer,
  jsonb,
  timestamp,
} from 'drizzle-orm/pg-core'
import { user } from './auth-schema'

export const onboardingState = pgTable('onboarding_state', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' })
    .unique(),
  currentStep: integer('current_step').notNull().default(1),
  data: jsonb('data').default({}),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})
