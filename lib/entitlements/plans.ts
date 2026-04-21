import type { PlanTier } from '@/types'

export type CrmMode = 'list' | 'kanban'
export type PostTemplateMode = 'simple' | 'variables'
export type MetricsMode = 'minimal' | 'simple' | 'detailed'
export type PlateSearchCycle = 'trial_total' | 'monthly'

export type PlanEntitlements = {
  vehicleLimit: number
  includedStores: number
  hasCustomDomainIncluded: boolean
  canBuyCustomDomainAddon: boolean
  monthlyAiCredits: number
  initialTopupCredits: number
  plateSearchLimit: number
  plateSearchCycle: PlateSearchCycle
  crmMode: CrmMode
  postTemplateMode: PostTemplateMode
  metricsMode: MetricsMode
  hasPriorityWhatsappSupport: boolean
  hasPortalIntegration: boolean
}

export const PLAN_ENTITLEMENTS: Record<PlanTier, PlanEntitlements> = {
  test_drive: {
    vehicleLimit: 1,
    includedStores: 1,
    hasCustomDomainIncluded: false,
    canBuyCustomDomainAddon: false,
    monthlyAiCredits: 0,
    initialTopupCredits: 1,
    plateSearchLimit: 3,
    plateSearchCycle: 'trial_total',
    crmMode: 'list',
    postTemplateMode: 'simple',
    metricsMode: 'minimal',
    hasPriorityWhatsappSupport: false,
    hasPortalIntegration: false,
  },
  start: {
    vehicleLimit: 15,
    includedStores: 1,
    hasCustomDomainIncluded: false,
    canBuyCustomDomainAddon: true,
    monthlyAiCredits: 5,
    initialTopupCredits: 10,
    plateSearchLimit: 20,
    plateSearchCycle: 'monthly',
    crmMode: 'list',
    postTemplateMode: 'simple',
    metricsMode: 'simple',
    hasPriorityWhatsappSupport: false,
    hasPortalIntegration: false,
  },
  turbo: {
    vehicleLimit: 50,
    includedStores: 1,
    hasCustomDomainIncluded: true,
    canBuyCustomDomainAddon: false,
    monthlyAiCredits: 50,
    initialTopupCredits: 0,
    plateSearchLimit: 60,
    plateSearchCycle: 'monthly',
    crmMode: 'kanban',
    postTemplateMode: 'variables',
    metricsMode: 'detailed',
    hasPriorityWhatsappSupport: true,
    hasPortalIntegration: false, // future feature
  },
}

export function getEntitlements(planTier: PlanTier): PlanEntitlements {
  return PLAN_ENTITLEMENTS[planTier]
}
