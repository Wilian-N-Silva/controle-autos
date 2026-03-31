import {
  pgTable,
  uuid,
  text,
  integer,
  jsonb,
  timestamp,
} from 'drizzle-orm/pg-core'
import { planTierEnum, subscriptionStatusEnum } from './enums'

export const tenants = pgTable('tenants', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').notNull(), // Supabase auth.users id
  slug: text('slug').notNull().unique(),
  businessName: text('business_name').notNull(),
  documentCnpj: text('document_cnpj'),
  phoneWhatsapp: text('phone_whatsapp'),
  email: text('email'),
  address: text('address'),
  logoUrl: text('logo_url'),
  primaryColor: text('primary_color'),
  config: jsonb('config').default({}), // lead_mode, post_template, etc.
  planTier: planTierEnum('plan_tier').notNull().default('elite'),
  subscriptionStatus: subscriptionStatusEnum('subscription_status')
    .notNull()
    .default('trialing'),
  aiMonthlyCredits: integer('ai_monthly_credits').notNull().default(0),
  aiTopupCredits: integer('ai_topup_credits').notNull().default(0),
  lastCreditRenewal: timestamp('last_credit_renewal', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})
