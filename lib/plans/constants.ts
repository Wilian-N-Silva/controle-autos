import type { PlanTier } from '@/types'

export const PLAN_VEHICLE_LIMITS: Record<PlanTier, number> = {
  test_drive: 1,
  start: 15,
  turbo: 50,
}

export const PLAN_PRICES_BRL: Record<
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
