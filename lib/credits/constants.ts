import type { PlanTier, CreditOperationType } from '@/types'

export const PLAN_MONTHLY_CREDITS: Record<PlanTier, number> = {
  lite: 10,
  elite: 30,
  pro: 70,
}

export const CREDIT_COSTS: Partial<Record<CreditOperationType, number>> = {
  ai_description: 1,
  ai_post: 1,
}
