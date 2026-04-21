import type { InferSelectModel } from 'drizzle-orm'
import type { tenants } from '../db/schema/tenants'

export type Tenant = InferSelectModel<typeof tenants>
export type PlanTier = Tenant['planTier']
export type BillingCycle = Tenant['billingCycle']
