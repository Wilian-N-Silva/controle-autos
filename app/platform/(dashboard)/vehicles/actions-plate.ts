'use server'

import { db } from '@/db'
import { vehiclePlateQueries } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { cacheBrandLogo } from '@/lib/cache-brand-logo'
import {
  plateResponseToVehicle,
  type PlateTransformResult,
} from '@/lib/transform/plate-to-vehicle'
import {
  assertCanSearchPlate,
  consumePlateSearch,
} from '@/lib/entitlements'
import type { PlateApiResponse } from '@/types/plate-api'
import mockData from '@/lib/mock/api-placas.mock.json'

export type LookupPlateResult =
  | { ok: true; data: PlateTransformResult }
  | { ok: false; error: string }

function normalizePlate(value: string): string | null {
  const normalized = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  return /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(normalized) ? normalized : null
}

export async function lookupPlate(plate: string): Promise<LookupPlateResult> {
  const normalizedPlate = normalizePlate(plate)
  if (!normalizedPlate) {
    return { ok: false, error: 'Placa invalida' }
  }

  const { tenant } = await getTenant()

  // Check plate search quota (also checks read-only/trial status)
  await assertCanSearchPlate(tenant)

  let responseData: PlateApiResponse
  let status: 'success' | 'error' | 'partial' = 'success'

  try {
    if (process.env.API_PLACAS_USE_MOCK === 'true') {
      responseData = mockData as unknown as PlateApiResponse
    } else {
      const token = process.env.API_PLACAS_KEY
      const endpoint = process.env.API_PLACAS_ENDPOINT

      if (!token || !endpoint) {
        throw new Error('Plate API not configured')
      }

      const normalizedEndpoint = endpoint.replace(/\/+$/, '')
      const res = await fetch(
        `${normalizedEndpoint}/${encodeURIComponent(normalizedPlate)}/${encodeURIComponent(token)}`,
      )
      if (!res.ok) {
        throw new Error(`API returned ${res.status}`)
      }
      responseData = await res.json()
    }

    // Cache brand logo locally
    if (responseData.logo) {
      responseData.logo = await cacheBrandLogo(responseData.logo)
    }

    // Transform to vehicle data
    const transformed = plateResponseToVehicle(responseData)

    // Determine audit status
    if (transformed.missingFields.length > 0) {
      status = 'partial'
    }

    // Persist audit trail
    await db.insert(vehiclePlateQueries).values({
      tenantId: tenant.id,
      plate: normalizedPlate,
      rawPayload: responseData,
      status,
      detectedMissingFields: transformed.missingFields,
    })

    // Consume one plate search from quota
    await consumePlateSearch(tenant.id)

    return { ok: true, data: transformed }
  } catch (err) {
    // Persist failed lookup for audit
    await db
      .insert(vehiclePlateQueries)
      .values({
        tenantId: tenant.id,
        plate: normalizedPlate,
        rawPayload: null,
        status: 'error',
        detectedMissingFields: null,
      })
      .catch(() => {}) // don't fail the whole request if audit insert fails

    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Erro na consulta da placa',
    }
  }
}
