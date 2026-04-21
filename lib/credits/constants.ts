import type { PlanTier, CreditOperationType } from '@/types'

export const PLAN_MONTHLY_CREDITS: Record<PlanTier, number> = {
  test_drive: 0,
  start: 5,
  turbo: 50,
}

export const PLAN_INITIAL_TOPUP_CREDITS: Record<PlanTier, number> = {
  test_drive: 1,
  start: 10,
  turbo: 0,
}

export const CREDIT_COSTS: Partial<Record<CreditOperationType, number>> = {
  ai_description: 1,
  ai_post: 1,
}
