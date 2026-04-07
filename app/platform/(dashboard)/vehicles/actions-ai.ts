'use server'

import { db } from '@/db'
import { vehicles } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { debitCredits } from '@/lib/credits'
import { CREDIT_COSTS } from '@/lib/credits/constants'
import { getBalance } from '@/lib/credits/balance'
import { buildDescriptionPrompt } from '@/lib/prompts/build-description-prompt'
import { renderPostTemplate } from '@/lib/templates/post-template'
import { eq, and } from 'drizzle-orm'
import { assertNotReadOnly } from '@/lib/entitlements'
import { revalidatePath } from 'next/cache'
import OpenAI from 'openai'
import type { Vehicle, VehicleInsert, CreditBalance } from '@/types'

const openai = new OpenAI()

type GenerateResult =
  | { success: true; description: string; balanceAfter: number }
  | { success: false; error: string }

/**
 * Generate AI description for an existing (persisted) vehicle.
 * Debits credits + saves to DB.
 */
export async function generateDescription(
  vehicleId: string,
): Promise<GenerateResult> {
  const { tenant } = await getTenant()
  assertNotReadOnly(tenant)

  const vehicle = await db.query.vehicles.findFirst({
    where: and(eq(vehicles.id, vehicleId), eq(vehicles.tenantId, tenant.id)),
  })

  if (!vehicle) return { success: false, error: 'Veículo não encontrado' }

  const result = await callAiDescription(tenant.id, vehicle)
  if (!result.success) return result

  await db
    .update(vehicles)
    .set({ aiDescription: result.description })
    .where(eq(vehicles.id, vehicleId))

  revalidatePath(`/vehicles/${vehicleId}`)

  return result
}

/**
 * Generate AI description from partial wizard data (vehicle not yet saved).
 * Debits credits but does NOT save to DB — caller stores in wizard state.
 */
export async function generateDescriptionFromDraft(
  data: Partial<VehicleInsert>,
): Promise<GenerateResult> {
  const { tenant } = await getTenant()
  assertNotReadOnly(tenant)

  // Build a "fake" Vehicle from draft data for the prompt builder
  const draft = {
    brand: data.brand ?? '',
    model: data.model ?? '',
    version: data.version ?? '',
    yearManufacture: data.yearManufacture ?? 0,
    yearModel: data.yearModel ?? 0,
    color: data.color ?? '',
    fuelType: data.fuelType ?? 'flex',
    transmissionType: data.transmissionType ?? 'manual',
    usageValue: data.usageValue ?? 0,
    usageUnitType: data.usageUnitType ?? 'km',
    armored: data.armored ?? false,
    price: data.price ?? '0',
    options: data.options ?? [],
    details: data.details ?? [],
  } as Vehicle

  if (!draft.brand || !draft.model) {
    return { success: false, error: 'Preencha marca e modelo antes de gerar a descrição' }
  }

  return callAiDescription(tenant.id, draft)
}

/**
 * Get current credit balance for the authenticated tenant.
 */
export async function getCreditBalance(): Promise<CreditBalance> {
  const { tenant } = await getTenant()
  return getBalance(tenant.id)
}

/**
 * Generate post text from template (no credits consumed).
 */
export async function generatePostText(
  vehicleId: string,
): Promise<{ success: true; text: string } | { success: false; error: string }> {
  const { tenant } = await getTenant()
  assertNotReadOnly(tenant)

  const vehicle = await db.query.vehicles.findFirst({
    where: and(eq(vehicles.id, vehicleId), eq(vehicles.tenantId, tenant.id)),
  })

  if (!vehicle) return { success: false, error: 'Veículo não encontrado' }

  const config = tenant.config as Record<string, unknown> | null
  const template = (config?.post_template as string) ?? null
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  const shortLinkBase = `${protocol}://${rootDomain}`

  const text = renderPostTemplate(vehicle, template, shortLinkBase)
  return { success: true, text }
}

// --- Internal ---

async function callAiDescription(
  tenantId: string,
  vehicle: Vehicle,
): Promise<GenerateResult> {
  const cost = CREDIT_COSTS.ai_description!
  const debit = await debitCredits(
    tenantId,
    'ai_description',
    cost,
    `Descrição IA: ${vehicle.brand} ${vehicle.model} ${vehicle.yearModel}`,
  )

  if (!debit.success) return debit

  const { system, user } = buildDescriptionPrompt(vehicle)

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.7,
    max_tokens: 300,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  })

  const description = completion.choices[0]?.message?.content?.trim()

  if (!description) {
    return { success: false, error: 'Falha ao gerar descrição' }
  }

  return {
    success: true,
    description,
    balanceAfter: debit.balanceAfter,
  }
}
