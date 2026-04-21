import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import type { Tenant } from '@/types'
import { getEntitlements } from './plans'
import { assertNotReadOnly } from './trial'

const MS_PER_DAY = 1000 * 60 * 60 * 24
const MONTHLY_CYCLE_DAYS = 30

export type PlateSearchBalance = {
  used: number
  limit: number
  remaining: number
}

export function getPlateSearchBalance(
  tenant: Pick<Tenant, 'plateSearchesUsed' | 'plateSearchesLimit'>,
): PlateSearchBalance {
  const used = tenant.plateSearchesUsed
  const limit = tenant.plateSearchesLimit
  return { used, limit, remaining: Math.max(0, limit - used) }
}

/**
 * For monthly plans, reset the plate search counter if the cycle has elapsed.
 * For trial_total, never resets.
 */
export async function resetPlateSearchCycleIfNeeded(
  tenant: Pick<Tenant, 'id' | 'planTier' | 'plateSearchCycleStart'>,
): Promise<void> {
  const entitlements = getEntitlements(tenant.planTier)

  // trial_total never resets
  if (entitlements.plateSearchCycle === 'trial_total') return

  const cycleStart = tenant.plateSearchCycleStart
  if (!cycleStart) {
    // First usage — initialize cycle start
    await db
      .update(tenants)
      .set({ plateSearchCycleStart: sql`now()` })
      .where(eq(tenants.id, tenant.id))
    return
  }

  const elapsed = Date.now() - new Date(cycleStart).getTime()
  if (elapsed >= MONTHLY_CYCLE_DAYS * MS_PER_DAY) {
    await db
      .update(tenants)
      .set({
        plateSearchesUsed: 0,
        plateSearchCycleStart: sql`now()`,
        updatedAt: sql`now()`,
      })
      .where(eq(tenants.id, tenant.id))
  }
}

export async function assertCanSearchPlate(
  tenant: Pick<
    Tenant,
    | 'id'
    | 'planTier'
    | 'trialEndsAt'
    | 'subscriptionStatus'
    | 'cancelsAt'
    | 'plateSearchesUsed'
    | 'plateSearchesLimit'
    | 'plateSearchCycleStart'
  >,
): Promise<void> {
  assertNotReadOnly(tenant)
  await resetPlateSearchCycleIfNeeded(tenant)

  // Re-read current usage after potential reset
  const current = await db.query.tenants.findFirst({
    where: eq(tenants.id, tenant.id),
    columns: { plateSearchesUsed: true, plateSearchesLimit: true },
  })

  if (!current) throw new Error('Unidade não encontrada')

  if (current.plateSearchesUsed >= current.plateSearchesLimit) {
    throw new Error(
      `Limite de ${current.plateSearchesLimit} buscas por placa atingido. Aguarde o próximo ciclo ou faça upgrade.`,
    )
  }
}

export async function consumePlateSearch(tenantId: string): Promise<void> {
  await db
    .update(tenants)
    .set({
      plateSearchesUsed: sql`${tenants.plateSearchesUsed} + 1`,
      updatedAt: sql`now()`,
    })
    .where(eq(tenants.id, tenantId))
}
