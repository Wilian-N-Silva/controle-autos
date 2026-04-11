'use client'

import { createContext, useContext } from 'react'
import type { Tenant } from '@/types'
import type { PlanEntitlements } from '@/lib/entitlements/plans'

type UserInfo = {
  name: string
  email: string
  image: string | null
  twoFactorEnabled?: boolean
}

type TenantContextValue = {
  tenant: Tenant
  user: UserInfo
  isReadOnly: boolean
  entitlements: PlanEntitlements
  trialDaysRemaining: number | null
  customDomain: string | null
}

const TenantContext = createContext<TenantContextValue | null>(null)

export function TenantProvider({
  children,
  value,
}: {
  children: React.ReactNode
  value: TenantContextValue
}) {
  return (
    <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
  )
}

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext)
  if (!ctx) {
    throw new Error('useTenant must be used within a TenantProvider')
  }
  return ctx
}
