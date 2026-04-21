'use server'

import { db } from '@/db'
import { tenants, vehicles } from '@/db/schema'
import { track } from '@/lib/analytics/track'
import {
  enforcePublicActionRateLimit,
  getPublicClientContext,
} from '@/lib/security/public-abuse'
import { logSecurityEvent } from '@/lib/security/audit'
import { and, eq, inArray } from 'drizzle-orm'

export async function trackWhatsAppClick(
  slug: string,
  vehicleId: string | null,
) {
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.slug, slug),
    columns: { id: true },
  })

  if (!tenant) return

  const publicClientContext = await getPublicClientContext()
  const rateLimit = await enforcePublicActionRateLimit(
    'whatsapp_click',
    tenant.id,
    publicClientContext,
  )
  if (!rateLimit.allowed) {
    await logSecurityEvent('public_action_blocked', {
      action: 'whatsapp_click',
      tenantId: tenant.id,
      tenantSlug: slug,
      reason: 'rate_limit',
      retryAfterSeconds: rateLimit.retryAfterSeconds,
      vehicleId,
      sessionId: publicClientContext.sessionId,
      fingerprintHash: publicClientContext.fingerprintHash,
    })
    return
  }

  let safeVehicleId: string | null = null
  if (vehicleId) {
    const vehicle = await db.query.vehicles.findFirst({
      where: and(
        eq(vehicles.id, vehicleId),
        eq(vehicles.tenantId, tenant.id),
        inArray(vehicles.status, ['available', 'reserved']),
      ),
      columns: { id: true },
    })
    safeVehicleId = vehicle?.id ?? null
  }

  await track({
    tenantId: tenant.id,
    eventType: 'whatsapp_click',
    vehicleId: safeVehicleId,
    metadata: { cta: 'whatsapp' },
  })
}

export async function trackPhoneClick(
  slug: string,
  vehicleId: string | null,
) {
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.slug, slug),
    columns: { id: true },
  })

  if (!tenant) return

  const publicClientContext = await getPublicClientContext()
  const rateLimit = await enforcePublicActionRateLimit(
    'phone_click',
    tenant.id,
    publicClientContext,
  )
  if (!rateLimit.allowed) {
    await logSecurityEvent('public_action_blocked', {
      action: 'phone_click',
      tenantId: tenant.id,
      tenantSlug: slug,
      reason: 'rate_limit',
      retryAfterSeconds: rateLimit.retryAfterSeconds,
      vehicleId,
      sessionId: publicClientContext.sessionId,
      fingerprintHash: publicClientContext.fingerprintHash,
    })
    return
  }

  let safeVehicleId: string | null = null
  if (vehicleId) {
    const vehicle = await db.query.vehicles.findFirst({
      where: and(
        eq(vehicles.id, vehicleId),
        eq(vehicles.tenantId, tenant.id),
        inArray(vehicles.status, ['available', 'reserved']),
      ),
      columns: { id: true },
    })
    safeVehicleId = vehicle?.id ?? null
  }

  await track({
    tenantId: tenant.id,
    eventType: 'phone_click',
    vehicleId: safeVehicleId,
    metadata: { cta: 'phone' },
  })
}
