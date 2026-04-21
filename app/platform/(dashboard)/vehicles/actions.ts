'use server'

import { db } from '@/db'
import { tenants, vehicles } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { vehicleInsertSchema } from '@/lib/schemas/vehicle-insert'
import { trackFunnelEvent } from '@/lib/analytics/funnel'
import {
  generateShortCode,
  generateSlug,
  generateTitle,
} from '@/lib/utils/vehicle'
import { assertCanAddVehicle } from '@/lib/plans'
import { assertNotReadOnly } from '@/lib/entitlements'
import { eq, and, desc, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { VehicleInsert, VehicleStatus } from '@/types'

export async function createVehicle(data: Partial<VehicleInsert>) {
  const { tenant } = await getTenant()

  await assertCanAddVehicle(tenant.id, tenant)

  const parsed = vehicleInsertSchema.parse(data)

  const slug = generateSlug(parsed.brand, parsed.model, parsed.yearModel)
  const title = generateTitle(
    parsed.brand,
    parsed.model,
    parsed.version,
    parsed.yearModel,
  )
  const shortCode = generateShortCode()

  const [vehicle] = await db
    .insert(vehicles)
    .values({
      ...parsed,
      tenantId: tenant.id,
      slug,
      title,
      shortCode,
    })
    .returning({ id: vehicles.id })

  // Track first vehicle registration for onboarding
  if (!tenant.firstVehicleRegistered) {
    await db
      .update(tenants)
      .set({ firstVehicleRegistered: true, updatedAt: sql`now()` })
      .where(eq(tenants.id, tenant.id))

    trackFunnelEvent('first_vehicle_registered', {
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      vehicleId: vehicle.id,
    })
  }

  revalidatePath('/vehicles')
  redirect(`/vehicles/${vehicle.id}`)
}

export async function updateVehicle(
  id: string,
  data: Partial<VehicleInsert>,
) {
  const { tenant } = await getTenant()
  assertNotReadOnly(tenant)

  const existing = await db.query.vehicles.findFirst({
    where: and(eq(vehicles.id, id), eq(vehicles.tenantId, tenant.id)),
  })

  if (!existing) throw new Error('Vehicle not found')

  const merged = { ...existing, ...data }

  const needsNewTitle =
    data.brand || data.model || data.version || data.yearModel
  const updates: Record<string, unknown> = {
    ...data,
    updatedAt: new Date(),
  }

  if (needsNewTitle) {
    updates.title = generateTitle(
      merged.brand,
      merged.model,
      merged.version!,
      merged.yearModel,
    )
  }

  await db
    .update(vehicles)
    .set(updates)
    .where(and(eq(vehicles.id, id), eq(vehicles.tenantId, tenant.id)))

  revalidatePath('/vehicles')
  revalidatePath(`/vehicles/${id}`)
}

export async function updateVehicleStatus(id: string, status: VehicleStatus) {
  const { tenant } = await getTenant()

  const existing = await db.query.vehicles.findFirst({
    where: and(eq(vehicles.id, id), eq(vehicles.tenantId, tenant.id)),
    columns: { status: true },
  })

  if (!existing) throw new Error('Veículo não encontrado')

  // Check plan limits when reactivating a sold/hidden vehicle
  const reactivating =
    ['available', 'reserved'].includes(status) &&
    ['sold', 'hidden'].includes(existing.status)
  if (reactivating) {
    await assertCanAddVehicle(tenant.id, tenant)
  }

  await db
    .update(vehicles)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(vehicles.id, id), eq(vehicles.tenantId, tenant.id)))

  revalidatePath('/vehicles')
  revalidatePath(`/vehicles/${id}`)
}

export async function deleteVehicle(id: string) {
  const { tenant } = await getTenant()
  assertNotReadOnly(tenant)

  // Fetch vehicle to clean up R2 photos
  const vehicle = await db.query.vehicles.findFirst({
    where: and(eq(vehicles.id, id), eq(vehicles.tenantId, tenant.id)),
    columns: { photos: true },
  })

  await db
    .delete(vehicles)
    .where(and(eq(vehicles.id, id), eq(vehicles.tenantId, tenant.id)))

  // Delete photos from R2 in background (don't block the response)
  if (vehicle?.photos && Array.isArray(vehicle.photos) && vehicle.photos.length > 0) {
    const { deleteFromR2, extractR2Key } = await import('@/lib/r2/delete')
    for (const url of vehicle.photos as string[]) {
      const key = extractR2Key(url)
      if (key) deleteFromR2(key).catch(() => {})
    }
  }

  revalidatePath('/vehicles')
  redirect('/vehicles')
}

export async function updateVehiclePhotos(id: string, photos: string[]) {
  const { tenant } = await getTenant()
  assertNotReadOnly(tenant)

  await db
    .update(vehicles)
    .set({ photos, updatedAt: new Date() })
    .where(and(eq(vehicles.id, id), eq(vehicles.tenantId, tenant.id)))

  revalidatePath('/vehicles')
  revalidatePath(`/vehicles/${id}`)
}

export async function getVehicles() {
  const { tenant } = await getTenant()

  return db.query.vehicles.findMany({
    where: eq(vehicles.tenantId, tenant.id),
    orderBy: [desc(vehicles.createdAt)],
  })
}

export async function getVehicle(id: string) {
  const { tenant } = await getTenant()

  return db.query.vehicles.findFirst({
    where: and(eq(vehicles.id, id), eq(vehicles.tenantId, tenant.id)),
  })
}

export async function getVehicleWithTenant(id: string) {
  const { tenant } = await getTenant()

  return db.query.vehicles.findFirst({
    where: and(eq(vehicles.id, id), eq(vehicles.tenantId, tenant.id)),
    with: { tenant: true },
  })
}
