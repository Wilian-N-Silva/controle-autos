import { pgEnum } from 'drizzle-orm/pg-core'

// --- Tenant ---

export const planTierEnum = pgEnum('plan_tier', [
  'test_drive',
  'start',
  'turbo',
])

export const billingCycleEnum = pgEnum('billing_cycle', [
  'trial',
  'monthly',
  'yearly',
])

export const subscriptionStatusEnum = pgEnum('subscription_status', [
  'trialing',
  'pending',
  'active',
  'past_due',
  'canceled',
])

// --- Vehicle ---

export const vehicleStatusEnum = pgEnum('vehicle_status', [
  'available',
  'reserved',
  'sold',
  'hidden',
])

export const vehicleTypeEnum = pgEnum('vehicle_type', [
  'car',
  'motorcycle',
  'truck',
  'nautical',
  'machinery',
])

export const bodyTypeEnum = pgEnum('body_type', [
  // cars
  'hatchback',
  'sedan',
  'suv',
  'pickup',
  'coupe',
  'convertible',
  'wagon',
  'minivan',
  'van',
  'buggy',
  // motorcycles
  'street',
  'scooter',
  'sport',
  'touring',
  'trail',
  'custom',
  'quad',
  'trike',
  'moped',
  // nautical
  'jetski',
  'speedboat',
  'boat',
  'sailboat',
  // trucks / heavy
  'truck_light',
  'truck_heavy',
  'bus',
  // general
  'machinery',
  'other',
])

export const fuelTypeEnum = pgEnum('fuel_type', [
  'gasoline',
  'ethanol',
  'flex',
  'diesel',
  'electric',
  'hybrid',
  'gas_ngv',
])

export const transmissionTypeEnum = pgEnum('transmission_type', [
  'manual',
  'automatic',
  'automated',
  'cvt',
  'other',
])

export const usageUnitTypeEnum = pgEnum('usage_unit_type', ['km', 'hours'])

// --- Leads ---

export const leadStatusEnum = pgEnum('lead_status', [
  'new',
  'in_progress',
  'converted',
  'lost',
])

// --- Credits ---

export const creditOperationTypeEnum = pgEnum('credit_operation_type', [
  'monthly_renewal',
  'ai_description',
  'ai_post',
  'topup_purchase',
  'manual_adjustment',
])

// --- AI generations ---

export const aiGenerationKindEnum = pgEnum('ai_generation_kind', [
  'description',
  'post',
])

// --- Analytics ---

export const analyticsEventTypeEnum = pgEnum('analytics_event_type', [
  'store_view',
  'vehicle_view',
  'whatsapp_click',
  'lead_submit',
  'phone_click',
  'short_link_visit',
])

// --- Domains ---

export const domainStatusEnum = pgEnum('domain_status', [
  'pending',
  'active',
  'failed',
  'disabled',
])
