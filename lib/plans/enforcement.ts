import { db } from '@/db'
import { vehicles } from '@/db/schema'
import { eq, and, inArray, count } from 'drizzle-orm'
import { PLAN_VEHICLE_LIMITS } from './constants'
import { assertNotReadOnly } from '@/lib/entitlements/trial'
import type { PlanTier, Tenant } from '@/types'

export type VehicleCapacity = {
  current: number
  limit: number
  remaining: number
  canAdd: boolean
}

export async function getActiveVehicleCount(
  tenantId: string,
): Promise<number> {
  const [result] = await db
    .select({ count: count() })
    .from(vehicles)
    .where(
      and(
        eq(vehicles.tenantId, tenantId),
        inArray(vehicles.status, ['available', 'reserved']),
      ),
    )
  return result?.count ?? 0
}

export async function getVehicleCapacity(
  tenantId: string,
  planTier: PlanTier,
): Promise<VehicleCapacity> {
  const current = await getActiveVehicleCount(tenantId)
  const limit = PLAN_VEHICLE_LIMITS[planTier]
  const remaining = Math.max(0, limit - current)
  return { current, limit, remaining, canAdd: remaining > 0 }
}

export async function assertCanAddVehicle(
  tenantId: string,
  tenant: Pick<Tenant, 'planTier' | 'trialEndsAt' | 'subscriptionStatus' | 'cancelsAt'>,
): Promise<void> {
  assertNotReadOnly(tenant)

  const { canAdd, limit } = await getVehicleCapacity(tenantId, tenant.planTier)
  if (!canAdd) {
    throw new Error(
      `Limite de ${limit} veículos atingido para o plano ${tenant.planTier}. Faça upgrade para adicionar mais.`,
    )
  }
}
