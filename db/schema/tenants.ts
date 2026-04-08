import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  jsonb,
  timestamp,
} from 'drizzle-orm/pg-core'
import {
  planTierEnum,
  subscriptionStatusEnum,
  billingCycleEnum,
} from './enums'
import { user } from './auth-schema'

export const tenants = pgTable('tenants', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  slug: text('slug').notNull().unique(),
  businessName: text('business_name').notNull(),
  documentCnpj: text('document_cnpj'),
  phoneWhatsapp: text('phone_whatsapp'),
  email: text('email'),
  addressCep: text('address_cep'),
  addressStreet: text('address_street'),
  addressNumber: text('address_number'),
  addressComplement: text('address_complement'),
  addressNeighborhood: text('address_neighborhood'),
  addressCity: text('address_city'),
  addressState: text('address_state'), // UF (2 chars)
  logoUrl: text('logo_url'),
  faviconUrl: text('favicon_url'),
  primaryColor: text('primary_color'),
  config: jsonb('config').default({}), // lead_mode, post_template, etc.

  // Plan & subscription
  planTier: planTierEnum('plan_tier').notNull().default('test_drive'),
  pendingPlanTier: planTierEnum('pending_plan_tier'), // scheduled downgrade
  billingCycle: billingCycleEnum('billing_cycle').notNull().default('trial'),
  subscriptionStatus: subscriptionStatusEnum('subscription_status')
    .notNull()
    .default('trialing'),

  // Trial
  trialEndsAt: timestamp('trial_ends_at', { withTimezone: true }),
  trialGracePeriodEndsAt: timestamp('trial_grace_period_ends_at', {
    withTimezone: true,
  }),
  dataRetentionDeadline: timestamp('data_retention_deadline', {
    withTimezone: true,
  }),

  // AI Credits
  aiMonthlyCredits: integer('ai_monthly_credits').notNull().default(0),
  aiTopupCredits: integer('ai_topup_credits').notNull().default(0),
  lastCreditRenewal: timestamp('last_credit_renewal', { withTimezone: true }),

  // Plate search quota
  plateSearchesUsed: integer('plate_searches_used').notNull().default(0),
  plateSearchesLimit: integer('plate_searches_limit').notNull().default(3),
  plateSearchCycleStart: timestamp('plate_search_cycle_start', {
    withTimezone: true,
  }),

  // Onboarding
  onboardingCompletedAt: timestamp('onboarding_completed_at', {
    withTimezone: true,
  }),
  hasOwnDomain: boolean('has_own_domain').notNull().default(false),
  ownDomainInput: text('own_domain_input'),
  referralSource: text('referral_source'),
  currentPlatform: text('current_platform'),
  socialLinks: jsonb('social_links'),
  firstVehicleRegistered: boolean('first_vehicle_registered')
    .notNull()
    .default(false),

  // Asaas billing
  asaasCustomerId: text('asaas_customer_id'),
  asaasSubscriptionId: text('asaas_subscription_id'),
  billingType: text('billing_type'), // 'PIX' | 'BOLETO' | 'CREDIT_CARD'
  subscriptionNextDueDate: timestamp('subscription_next_due_date', {
    withTimezone: true,
  }),
  lastPaymentConfirmedAt: timestamp('last_payment_confirmed_at', {
    withTimezone: true,
  }),
  cancelsAt: timestamp('cancels_at', { withTimezone: true }), // graceful cancel: active until this date

  // Admin-managed subscription metadata
  billingOrigin: text('billing_origin'), // 'asaas' | 'admin_granted' | 'promotional'
  discountPercent: integer('discount_percent'),
  discountNotes: text('discount_notes'),
  isLifetime: boolean('is_lifetime').notNull().default(false),
  adminNotes: text('admin_notes'),

  // Demo store (admin-owned, no real notifications)
  isDemo: boolean('is_demo').notNull().default(false),

  // Newsletter
  newsletterOptOut: boolean('newsletter_opt_out').notNull().default(false),

  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})
