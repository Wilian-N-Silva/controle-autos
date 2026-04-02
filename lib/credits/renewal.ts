import { db } from '@/db'
import { tenants, creditLedger } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import { PLAN_MONTHLY_CREDITS } from './constants'
import type { PlanTier } from '@/types'

export async function renewMonthlyCredits(
  tenantId: string,
  planTier: PlanTier,
): Promise<{ newBalance: number }> {
  const monthlyAllowance = PLAN_MONTHLY_CREDITS[planTier]

  await db.transaction(async (tx) => {
    const tenant = await tx.query.tenants.findFirst({
      where: eq(tenants.id, tenantId),
      columns: { aiTopupCredits: true },
    })
    const topup = tenant?.aiTopupCredits ?? 0
    const balanceAfter = monthlyAllowance + topup

    await tx
      .update(tenants)
      .set({
        aiMonthlyCredits: monthlyAllowance,
        lastCreditRenewal: sql`now()`,
        updatedAt: sql`now()`,
      })
      .where(eq(tenants.id, tenantId))

    await tx.insert(creditLedger).values({
      tenantId,
      operationType: 'monthly_renewal',
      amount: monthlyAllowance,
      balanceAfter,
      description: `Renovação mensal — plano ${planTier}`,
    })
  })

  return { newBalance: monthlyAllowance }
}
