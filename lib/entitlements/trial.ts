import type { Tenant } from '@/types'

export function isTrialActive(tenant: Pick<Tenant, 'planTier' | 'trialEndsAt'>): boolean {
  if (tenant.planTier !== 'test_drive') return false
  if (!tenant.trialEndsAt) return false
  return new Date(tenant.trialEndsAt) > new Date()
}

export function isTrialExpired(tenant: Pick<Tenant, 'planTier' | 'trialEndsAt'>): boolean {
  if (tenant.planTier !== 'test_drive') return false
  if (!tenant.trialEndsAt) return false
  return new Date(tenant.trialEndsAt) <= new Date()
}

export function isInGracePeriod(
  tenant: Pick<Tenant, 'planTier' | 'trialEndsAt' | 'trialGracePeriodEndsAt'>,
): boolean {
  if (!isTrialExpired(tenant)) return false
  if (!tenant.trialGracePeriodEndsAt) return false
  return new Date(tenant.trialGracePeriodEndsAt) > new Date()
}

export function isDataRetentionExpired(
  tenant: Pick<Tenant, 'dataRetentionDeadline'>,
): boolean {
  if (!tenant.dataRetentionDeadline) return false
  return new Date(tenant.dataRetentionDeadline) <= new Date()
}

export function isReadOnly(
  tenant: Pick<Tenant, 'planTier' | 'trialEndsAt' | 'subscriptionStatus' | 'cancelsAt'>,
): boolean {
  // Trial expired → read-only
  if (tenant.planTier === 'test_drive' && isTrialExpired(tenant)) return true

  // Subscription canceled and past cancelsAt → read-only
  if (tenant.subscriptionStatus === 'canceled') {
    if (!tenant.cancelsAt) return true
    return new Date(tenant.cancelsAt) <= new Date()
  }

  return false
}

export function assertNotReadOnly(
  tenant: Pick<Tenant, 'planTier' | 'trialEndsAt' | 'subscriptionStatus' | 'cancelsAt'>,
): void {
  if (isReadOnly(tenant)) {
    throw new Error(
      tenant.planTier === 'test_drive'
        ? 'Seu período de teste expirou. Faça upgrade para continuar.'
        : 'Sua assinatura está inativa. Reative para continuar.',
    )
  }
}

export function getTrialDaysRemaining(
  tenant: Pick<Tenant, 'planTier' | 'trialEndsAt'>,
): number | null {
  if (tenant.planTier !== 'test_drive' || !tenant.trialEndsAt) return null
  const msPerDay = 1000 * 60 * 60 * 24
  const remaining = Math.ceil(
    (new Date(tenant.trialEndsAt).getTime() - Date.now()) / msPerDay,
  )
  return Math.max(0, remaining)
}
