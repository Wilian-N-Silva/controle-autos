'use server'

import { db } from '@/db'
import { tenants, creditLedger } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import type { CreditOperationType } from '@/types'

type DebitResult =
  | { success: true; balanceAfter: number }
  | { success: false; error: string }

export async function debitCredits(
  tenantId: string,
  operationType: CreditOperationType,
  cost: number,
  description: string,
): Promise<DebitResult> {
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, tenantId),
    columns: { aiMonthlyCredits: true, aiTopupCredits: true },
  })

  if (!tenant) return { success: false, error: 'Tenant não encontrado' }

  const { aiMonthlyCredits, aiTopupCredits } = tenant
  const total = aiMonthlyCredits + aiTopupCredits

  if (total < cost) {
    return { success: false, error: 'Créditos insuficientes' }
  }

  // Monthly-first consumption (RB-008)
  const monthlyDebit = Math.min(aiMonthlyCredits, cost)
  const topupDebit = cost - monthlyDebit

  const newMonthly = aiMonthlyCredits - monthlyDebit
  const newTopup = aiTopupCredits - topupDebit
  const balanceAfter = newMonthly + newTopup

  await db.transaction(async (tx) => {
    await tx
      .update(tenants)
      .set({
        aiMonthlyCredits: newMonthly,
        aiTopupCredits: newTopup,
        updatedAt: sql`now()`,
      })
      .where(eq(tenants.id, tenantId))
    await tx.insert(creditLedger).values({
      tenantId,
      operationType,
      amount: -cost,
      balanceAfter,
      description,
    })
  })

  return { success: true, balanceAfter }
}
