'use server'

import { db } from '@/db'
import { tenants, vehicles, leads, creditLedger, user } from '@/db/schema'
import { eq, sql, and, ilike, or, gte, desc } from 'drizzle-orm'
import { requireAdmin } from '@/lib/auth/require-admin'
import { revalidatePath } from 'next/cache'
import { PLAN_ENTITLEMENTS } from '@/lib/entitlements/plans'
import type { PlanTier } from '@/types'
import { normalizeCnpj } from '@/lib/cnpj'

// ── List tenants ──

export type TenantListItem = {
  id: string
  businessName: string
  slug: string
  planTier: string
  subscriptionStatus: string
  vehicleCount: number
  aiMonthlyCredits: number
  aiTopupCredits: number
  ownerEmail: string
  createdAt: Date
}

export async function listTenants(opts: {
  search?: string
  planTier?: string
  subscriptionStatus?: string
  page?: number
  perPage?: number
}): Promise<{ items: TenantListItem[]; total: number }> {
  await requireAdmin()

  const { search, planTier, subscriptionStatus, page = 1, perPage = 20 } = opts

  const conditions = []

  if (search) {
    const pattern = `%${search}%`
    const cnpjPattern = `%${normalizeCnpj(search)}%`
    conditions.push(
      or(
        ilike(tenants.businessName, pattern),
        ilike(tenants.slug, pattern),
        ilike(tenants.documentCnpj, cnpjPattern),
        ilike(user.email, pattern),
      ),
    )
  }

  if (planTier) {
    conditions.push(eq(tenants.planTier, planTier as PlanTier))
  }

  if (subscriptionStatus) {
    conditions.push(eq(tenants.subscriptionStatus, subscriptionStatus as typeof tenants.subscriptionStatus.enumValues[number]))
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined

  const vehicleCountSq = db
    .select({
      tenantId: vehicles.tenantId,
      count: sql<number>`count(*)::int`.as('vehicle_count'),
    })
    .from(vehicles)
    .groupBy(vehicles.tenantId)
    .as('vc')

  const baseQuery = db
    .select({
      id: tenants.id,
      businessName: tenants.businessName,
      slug: tenants.slug,
      planTier: tenants.planTier,
      subscriptionStatus: tenants.subscriptionStatus,
      vehicleCount: sql<number>`coalesce(${vehicleCountSq.count}, 0)::int`,
      aiMonthlyCredits: tenants.aiMonthlyCredits,
      aiTopupCredits: tenants.aiTopupCredits,
      ownerEmail: user.email,
      createdAt: tenants.createdAt,
    })
    .from(tenants)
    .innerJoin(user, eq(tenants.ownerId, user.id))
    .leftJoin(vehicleCountSq, eq(tenants.id, vehicleCountSq.tenantId))

  const countQuery = db
    .select({ count: sql<number>`count(*)::int` })
    .from(tenants)
    .innerJoin(user, eq(tenants.ownerId, user.id))

  const [items, totalResult] = await Promise.all([
    where
      ? baseQuery
          .where(where)
          .orderBy(desc(tenants.createdAt))
          .limit(perPage)
          .offset((page - 1) * perPage)
      : baseQuery
          .orderBy(desc(tenants.createdAt))
          .limit(perPage)
          .offset((page - 1) * perPage),
    where
      ? countQuery.where(where)
      : countQuery,
  ])

  return {
    items: items as TenantListItem[],
    total: totalResult[0]?.count ?? 0,
  }
}

// ── Tenant detail ──

export async function getTenantDetails(tenantId: string) {
  await requireAdmin()

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, tenantId),
  })

  if (!tenant) throw new Error('Tenant not found')

  const owner = await db
    .select({ email: user.email, name: user.name })
    .from(user)
    .where(eq(user.id, tenant.ownerId))
    .limit(1)

  const [vehicleCount, leadCount, recentCredits] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(vehicles)
      .where(eq(vehicles.tenantId, tenantId)),

    db
      .select({ count: sql<number>`count(*)::int` })
      .from(leads)
      .where(eq(leads.tenantId, tenantId)),

    db
      .select()
      .from(creditLedger)
      .where(eq(creditLedger.tenantId, tenantId))
      .orderBy(desc(creditLedger.createdAt))
      .limit(10),
  ])

  return {
    tenant,
    ownerEmail: owner[0]?.email ?? 'N/A',
    ownerName: owner[0]?.name ?? 'N/A',
    vehicleCount: vehicleCount[0]?.count ?? 0,
    leadCount: leadCount[0]?.count ?? 0,
    recentCredits,
  }
}

// ── Admin actions ──

export async function updateTenantPlan(tenantId: string, planTier: PlanTier) {
  await requireAdmin()

  const entitlements = PLAN_ENTITLEMENTS[planTier]

  // When admin assigns a paid plan, also activate the subscription
  // and mark billing origin so the tenant doesn't hit "customer not found" errors
  const isPaid = planTier !== 'test_drive'

  await db
    .update(tenants)
    .set({
      planTier,
      aiMonthlyCredits: entitlements.monthlyAiCredits,
      plateSearchesLimit: entitlements.plateSearchLimit,
      ...(isPaid && {
        subscriptionStatus: 'active' as const,
        billingOrigin: 'admin_granted',
        billingCycle: 'monthly' as const,
      }),
      updatedAt: new Date(),
    })
    .where(eq(tenants.id, tenantId))

  revalidatePath(`/admin/tenants/${tenantId}`)
}

export async function updateTenantStatus(
  tenantId: string,
  subscriptionStatus: typeof tenants.subscriptionStatus.enumValues[number],
) {
  await requireAdmin()

  await db
    .update(tenants)
    .set({
      subscriptionStatus,
      updatedAt: new Date(),
    })
    .where(eq(tenants.id, tenantId))

  revalidatePath(`/admin/tenants/${tenantId}`)
}

export async function updateSubscriptionMetadata(
  tenantId: string,
  data: {
    billingOrigin: string
    discountPercent: number | null
    discountNotes: string
    isLifetime: boolean
    adminNotes: string
  },
) {
  await requireAdmin()

  await db
    .update(tenants)
    .set({
      billingOrigin: data.billingOrigin || null,
      discountPercent: data.discountPercent,
      discountNotes: data.discountNotes.trim() || null,
      isLifetime: data.isLifetime,
      adminNotes: data.adminNotes.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(tenants.id, tenantId))

  revalidatePath(`/admin/tenants/${tenantId}`)
}

export async function toggleDemoStore(tenantId: string, isDemo: boolean) {
  await requireAdmin()

  await db
    .update(tenants)
    .set({ isDemo, updatedAt: new Date() })
    .where(eq(tenants.id, tenantId))

  revalidatePath(`/admin/tenants/${tenantId}`)
}

export async function adjustCredits(
  tenantId: string,
  amount: number,
  description: string,
) {
  await requireAdmin()

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, tenantId),
    columns: { aiTopupCredits: true },
  })

  if (!tenant) throw new Error('Tenant not found')

  const newBalance = tenant.aiTopupCredits + amount

  await db.transaction(async (tx) => {
    await tx.insert(creditLedger).values({
      tenantId,
      operationType: 'manual_adjustment',
      amount,
      balanceAfter: newBalance,
      description,
    })

    await tx
      .update(tenants)
      .set({
        aiTopupCredits: newBalance,
        updatedAt: new Date(),
      })
      .where(eq(tenants.id, tenantId))
  })

  revalidatePath(`/admin/tenants/${tenantId}`)
}
