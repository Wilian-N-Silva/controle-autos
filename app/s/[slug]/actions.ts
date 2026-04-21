'use server'

import { db } from '@/db'
import { tenants, vehicles } from '@/db/schema'
import { eq, and, inArray, desc } from 'drizzle-orm'
import {
  getStorefrontStatus,
  type StorefrontStatus,
} from '@/lib/entitlements/storefront'

export async function getTenantBySlug(slug: string) {
  return db.query.tenants.findFirst({
    where: eq(tenants.slug, slug),
  })
}

export async function getTenantStorefrontStatus(
  slug: string,
): Promise<{ tenant: NonNullable<Awaited<ReturnType<typeof getTenantBySlug>>>; status: StorefrontStatus } | null> {
  const tenant = await getTenantBySlug(slug)
  if (!tenant) return null
  const status = getStorefrontStatus(tenant)
  return { tenant, status }
}

export async function getPublicVehicles(tenantId: string) {
  return db.query.vehicles.findMany({
    where: and(
      eq(vehicles.tenantId, tenantId),
      inArray(vehicles.status, ['available', 'reserved']),
    ),
    orderBy: [desc(vehicles.featured), desc(vehicles.createdAt)],
  })
}

export async function getPublicVehicleBySlug(
  tenantId: string,
  vehicleSlug: string,
) {
  return db.query.vehicles.findFirst({
    where: and(
      eq(vehicles.tenantId, tenantId),
      eq(vehicles.slug, vehicleSlug),
      inArray(vehicles.status, ['available', 'reserved']),
    ),
  })
}
