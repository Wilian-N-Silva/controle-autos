import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
} from 'drizzle-orm/pg-core'

export const newsletters = pgTable('newsletters', {
  id: uuid('id').primaryKey().defaultRandom(),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  audience: text('audience').notNull().default('all'), // 'all' | 'plan:start' | 'plan:turbo' | 'status:active' | 'status:trialing'
  audienceFilter: jsonb('audience_filter').$type<Record<string, string>>(),
  recipientCount: integer('recipient_count').notNull().default(0),
  sentAt: timestamp('sent_at', { withTimezone: true }).notNull().defaultNow(),
})
