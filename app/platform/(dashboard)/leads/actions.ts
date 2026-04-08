'use server'

import { db } from '@/db'
import { leads } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { assertNotReadOnly } from '@/lib/entitlements'
import { eq, and, desc, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import type { LeadStatus } from '@/types'

export async function getLeads() {
  const { tenant } = await getTenant()
  return db.query.leads.findMany({
    where: eq(leads.tenantId, tenant.id),
    orderBy: [desc(leads.createdAt)],
    with: { vehicle: { columns: { id: true, title: true } } },
  })
}

export async function getNewLeadCount(): Promise<number> {
  const { tenant } = await getTenant()
  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leads)
    .where(and(eq(leads.tenantId, tenant.id), eq(leads.status, 'new')))
  return result[0]?.count ?? 0
}

export async function updateLeadStatus(leadId: string, status: LeadStatus) {
  const { tenant } = await getTenant()
  assertNotReadOnly(tenant)
  await db
    .update(leads)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(leads.id, leadId), eq(leads.tenantId, tenant.id)))
  revalidatePath('/leads')
}

export async function updateLeadNotes(leadId: string, notes: string) {
  const { tenant } = await getTenant()
  assertNotReadOnly(tenant)
  await db
    .update(leads)
    .set({ notes: notes.trim() || null, updatedAt: new Date() })
    .where(and(eq(leads.id, leadId), eq(leads.tenantId, tenant.id)))
  revalidatePath('/leads')
}

export async function updateLeadAssignment(leadId: string, assignedTo: string) {
  const { tenant } = await getTenant()
  assertNotReadOnly(tenant)
  await db
    .update(leads)
    .set({ assignedTo: assignedTo.trim() || null, updatedAt: new Date() })
    .where(and(eq(leads.id, leadId), eq(leads.tenantId, tenant.id)))
  revalidatePath('/leads')
}
