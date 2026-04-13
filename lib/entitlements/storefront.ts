import type { Tenant } from '@/types'
import { isTrialActive, isInGracePeriod } from './trial'

type TenantForAvailability = Pick<
  Tenant,
  | 'planTier'
  | 'trialEndsAt'
  | 'trialGracePeriodEndsAt'
  | 'subscriptionStatus'
  | 'cancelsAt'
>

export type StorefrontStatus =
  | 'available'
  | 'grace_period'
  | 'unavailable'

/**
 * Determines whether a tenant's storefront should be publicly accessible.
 *
 * Policy:
 * - trial active          → available
 * - trial expired, in grace period → grace_period (visible, may show banner)
 * - trial expired, no grace  → unavailable
 * - subscription active   → available
 * - subscription pending  → available (trial still active or just subscribed)
 * - subscription past_due → available (keep storefront up during retry window)
 * - subscription canceled, before cancelsAt → available
 * - subscription canceled, past cancelsAt   → unavailable
 */
export function getStorefrontStatus(tenant: TenantForAvailability): StorefrontStatus {
  const { subscriptionStatus } = tenant

  // Active paid subscription
  if (subscriptionStatus === 'active') return 'available'

  // Pending payment — keep storefront accessible (trial still active or just subscribed)
  if (subscriptionStatus === 'pending') {
    // If still on trial, check trial status
    if (tenant.planTier === 'test_drive') {
      if (isTrialActive(tenant)) return 'available'
      if (isInGracePeriod(tenant)) return 'grace_period'
      return 'unavailable'
    }
    // Non-trial pending (reactivation) — keep visible during payment window
    return 'available'
  }

  // Past due — keep visible during Asaas retry window
  if (subscriptionStatus === 'past_due') return 'available'

  // Trialing
  if (subscriptionStatus === 'trialing') {
    if (isTrialActive(tenant)) return 'available'
    if (isInGracePeriod(tenant)) return 'grace_period'
    return 'unavailable'
  }

  // Canceled
  if (subscriptionStatus === 'canceled') {
    if (tenant.cancelsAt && new Date(tenant.cancelsAt) > new Date()) {
      return 'available'
    }
    return 'unavailable'
  }

  return 'unavailable'
}

export function isStorefrontAvailable(tenant: TenantForAvailability): boolean {
  const status = getStorefrontStatus(tenant)
  return status === 'available' || status === 'grace_period'
}
