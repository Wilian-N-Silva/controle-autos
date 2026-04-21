'use server'

import { db } from '@/db'
import { creditLedger } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import {
  createPayment,
  getOutstandingDebt,
  formatOutstandingDebtMessage,
} from '@/lib/asaas/client'
import { TOPUP_PACKAGES } from '@/lib/credits/topup-packages'
import { eq, desc, and, gte, lt } from 'drizzle-orm'
import { sql } from 'drizzle-orm'
import type { CreditLedgerEntry } from '@/types'

export async function getCreditHistory(): Promise<CreditLedgerEntry[]> {
  const { tenant } = await getTenant()

  return db
    .select()
    .from(creditLedger)
    .where(eq(creditLedger.tenantId, tenant.id))
    .orderBy(desc(creditLedger.createdAt))
    .limit(50)
}

export type DailyUsage = {
  date: string // YYYY-MM-DD
  total: number
  byType: Record<string, number>
}

export async function getCreditUsageChart(): Promise<DailyUsage[]> {
  const { tenant } = await getTenant()

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  thirtyDaysAgo.setHours(0, 0, 0, 0)

  // Get all debit entries (negative amounts) in last 30 days
  const entries = await db
    .select({
      operationType: creditLedger.operationType,
      amount: creditLedger.amount,
      createdAt: creditLedger.createdAt,
    })
    .from(creditLedger)
    .where(
      and(
        eq(creditLedger.tenantId, tenant.id),
        lt(creditLedger.amount, 0),
        gte(creditLedger.createdAt, thirtyDaysAgo),
      ),
    )
    .orderBy(creditLedger.createdAt)

  // Group by date
  const byDate = new Map<string, { total: number; byType: Record<string, number> }>()

  // Initialize all 30 days
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo)
    d.setDate(d.getDate() + i)
    const key = d.toISOString().split('T')[0]
    byDate.set(key, { total: 0, byType: {} })
  }

  for (const entry of entries) {
    const key = new Date(entry.createdAt).toISOString().split('T')[0]
    const day = byDate.get(key)
    if (!day) continue

    const used = Math.abs(entry.amount)
    day.total += used
    day.byType[entry.operationType] = (day.byType[entry.operationType] ?? 0) + used
  }

  return Array.from(byDate.entries()).map(([date, data]) => ({
    date,
    ...data,
  }))
}

export async function purchaseTopup(
  packageId: string,
): Promise<{ success: boolean; invoiceUrl?: string | null; error?: string }> {
  const { tenant } = await getTenant()

  // Only Start and Turbo can purchase top-ups
  if (tenant.planTier === 'test_drive') {
    return { success: false, error: 'Recargas estão disponíveis apenas para planos Start e Turbo' }
  }

  if (!tenant.asaasCustomerId) {
    // Admin-granted plans don't have Asaas billing — can't purchase via payment
    if (tenant.billingOrigin === 'admin_granted') {
      return { success: false, error: 'Seu plano foi concedido pelo administrador. Entre em contato para recargas.' }
    }
    return { success: false, error: 'Cliente de pagamento não encontrado. Ative uma assinatura primeiro.' }
  }

  const pkg = TOPUP_PACKAGES.find((p) => p.id === packageId)
  if (!pkg) {
    return { success: false, error: 'Pacote inválido' }
  }

  try {
    const debt = await getOutstandingDebt(tenant.asaasCustomerId)
    if (debt.hasDebt) {
      return { success: false, error: formatOutstandingDebtMessage(debt) }
    }

    const today = new Date().toISOString().split('T')[0]
    const payment = await createPayment({
      customer: tenant.asaasCustomerId,
      billingType: tenant.billingType ?? 'PIX',
      value: pkg.priceInCents / 100,
      dueDate: today,
      description: `Recarga de ${pkg.credits} créditos IA — Controle.autos`,
      externalReference: `tenant:${tenant.id}|type:topup|credits:${pkg.credits}`,
    })

    return { success: true, invoiceUrl: payment.invoiceUrl }
  } catch (err) {
    console.error('[credits] topup purchase error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Erro ao criar pagamento',
    }
  }
}
