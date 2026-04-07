import type { PlanTier } from '@/types'

export const PLAN_PRICES: Record<
  Exclude<PlanTier, 'test_drive'>,
  { monthly: number; yearly: number }
> = {
  start: { monthly: 97, yearly: 970 },
  turbo: { monthly: 197, yearly: 1970 },
}

export const PLAN_LABELS: Record<PlanTier, string> = {
  test_drive: 'Test-drive',
  start: 'Start',
  turbo: 'Turbo',
}

export const UPSELL_PRICES = {
  additionalStore: 79,
  additionalSeat: 29,
  aiCreditPack50: 29.9,
  customDomainAddon: 29.9,
} as const

export function getPlanPrice(
  planTier: Exclude<PlanTier, 'test_drive'>,
  cycle: 'monthly' | 'yearly',
): number {
  return PLAN_PRICES[planTier][cycle]
}
