import type { PlanTier } from '@/types'

export const PLAN_VEHICLE_LIMITS: Record<PlanTier, number> = {
  lite: 10,
  elite: 30,
  pro: 70,
}

export const PLAN_PRICES_BRL: Record<PlanTier, number> = {
  lite: 97,
  elite: 247,
  pro: 347,
}

export const PLAN_LABELS: Record<PlanTier, string> = {
  lite: 'Lite',
  elite: 'Elite',
  pro: 'Pro',
}
