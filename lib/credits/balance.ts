import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq } from 'drizzle-orm'
import type { CreditBalance } from '@/types'

export async function getBalance(tenantId: string): Promise<CreditBalance> {
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, tenantId),
    columns: { aiMonthlyCredits: true, aiTopupCredits: true },
  })

  if (!tenant) throw new Error('Tenant not found')

  return {
    monthly: tenant.aiMonthlyCredits,
    topup: tenant.aiTopupCredits,
    total: tenant.aiMonthlyCredits + tenant.aiTopupCredits,
  }
}
