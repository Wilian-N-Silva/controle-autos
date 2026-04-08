'use server'

import { db } from '@/db'
import { billingEvents } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { eq, desc } from 'drizzle-orm'

export async function getBillingHistory() {
  const { tenant } = await getTenant()

  return db
    .select()
    .from(billingEvents)
    .where(eq(billingEvents.tenantId, tenant.id))
    .orderBy(desc(billingEvents.createdAt))
    .limit(50)
}
