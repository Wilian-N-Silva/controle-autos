'use server'

import { db } from '@/db'
import { creditLedger } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { eq, desc } from 'drizzle-orm'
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
