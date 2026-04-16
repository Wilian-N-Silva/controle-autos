'use server'

import { db } from '@/db'
import { vehicles, aiGeneratedTexts } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { debitCredits } from '@/lib/credits'
import { CREDIT_COSTS } from '@/lib/credits/constants'
import { getBalance } from '@/lib/credits/balance'
import { buildDescriptionPrompt } from '@/lib/prompts/build-description-prompt'
import { buildPostPrompt } from '@/lib/prompts/build-post-prompt'
import { renderPostTemplate } from '@/lib/templates/post-template'
import { calculateCostUsd } from '@/lib/ai/pricing'
import { eq, and, desc } from 'drizzle-orm'
import { assertNotReadOnly } from '@/lib/entitlements'
import { revalidatePath } from 'next/cache'
import OpenAI from 'openai'
import type { Vehicle, VehicleInsert, CreditBalance } from '@/types'

const openai = new OpenAI()
const AI_MODEL = 'gpt-4o-mini'
const POST_TEMPERATURE = 0.8
const POST_MAX_TOKENS = 400
const DESCRIPTION_TEMPERATURE = 0.7
const DESCRIPTION_MAX_TOKENS = 300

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
  const { tenant, userId } = await getTenant()
  assertNotReadOnly(tenant)

  const vehicle = await db.query.vehicles.findFirst({
    where: and(eq(vehicles.id, vehicleId), eq(vehicles.tenantId, tenant.id)),
  })

  if (!vehicle) return { success: false, error: 'Veículo não encontrado' }

  const result = await callAiDescription(tenant.id, vehicle, {
    userId,
    vehicleId,
  })
  if (!result.success) return result

  await db
    .update(vehicles)
    .set({ aiDescription: result.description })
    .where(and(eq(vehicles.id, vehicleId), eq(vehicles.tenantId, tenant.id)))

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
  const { tenant, userId } = await getTenant()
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

  return callAiDescription(tenant.id, draft, { userId })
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

type AiPostResult =
  | { success: true; text: string; balanceAfter: number }
  | { success: false; error: string }

/**
 * Generate social-media-ready post text using LLM. Costs 1 AI credit.
 */
export async function generateAiPostText(
  vehicleId: string,
  platform: 'instagram' | 'olx' | 'whatsapp' = 'instagram',
): Promise<AiPostResult> {
  const { tenant, userId } = await getTenant()
  assertNotReadOnly(tenant)

  const vehicle = await db.query.vehicles.findFirst({
    where: and(eq(vehicles.id, vehicleId), eq(vehicles.tenantId, tenant.id)),
  })

  if (!vehicle) return { success: false, error: 'Veículo não encontrado' }

  const cost = CREDIT_COSTS.ai_post!
  const debit = await debitCredits(
    tenant.id,
    'ai_post',
    cost,
    `Post IA (${platform}): ${vehicle.brand} ${vehicle.model} ${vehicle.yearModel}`,
  )

  if (!debit.success) return debit

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  const shortLink = `${protocol}://${rootDomain}/v/${vehicle.shortCode}`

  const priorPosts = await db
    .select({ angle: aiGeneratedTexts.angle, text: aiGeneratedTexts.text })
    .from(aiGeneratedTexts)
    .where(
      and(
        eq(aiGeneratedTexts.vehicleId, vehicleId),
        eq(aiGeneratedTexts.kind, 'post'),
        eq(aiGeneratedTexts.platform, platform),
      ),
    )
    .orderBy(desc(aiGeneratedTexts.createdAt))
    .limit(2)

  const excludeAngles = priorPosts[0]?.angle ? [priorPosts[0].angle] : []
  const priorPostSnippets = priorPosts.map((p) =>
    p.text.slice(0, 80).replace(/\s+/g, ' ').trim(),
  )

  const { system, user, angle, promptVersion } = buildPostPrompt({
    vehicle,
    platform,
    shortLink,
    excludeAngles,
    priorPostSnippets,
  })

  const startedAt = Date.now()

  try {
    const completion = await openai.chat.completions.create({
      model: AI_MODEL,
      temperature: POST_TEMPERATURE,
      max_tokens: POST_MAX_TOKENS,
      seed: Math.floor(Math.random() * 1_000_000_000),
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    })

    const latencyMs = Date.now() - startedAt
    const text = completion.choices[0]?.message?.content?.trim()

    if (!text) {
      return { success: false, error: 'Falha ao gerar texto de post' }
    }

    const tokensInput = completion.usage?.prompt_tokens ?? null
    const tokensOutput = completion.usage?.completion_tokens ?? null
    const costUsd =
      tokensInput != null && tokensOutput != null
        ? calculateCostUsd(AI_MODEL, tokensInput, tokensOutput)
        : null

    await db.insert(aiGeneratedTexts).values({
      vehicleId,
      tenantId: tenant.id,
      userId,
      kind: 'post',
      platform,
      text,
      model: AI_MODEL,
      temperature: POST_TEMPERATURE,
      maxTokens: POST_MAX_TOKENS,
      promptVersion,
      angle,
      tokensInput,
      tokensOutput,
      latencyMs,
      costUsd: costUsd != null ? costUsd.toFixed(6) : null,
    })

    return { success: true, text, balanceAfter: debit.balanceAfter }
  } catch (err) {
    console.error('[ai-post] generation error:', err)
    return { success: false, error: 'Erro ao gerar texto com IA' }
  }
}

/**
 * Get saved AI-generated post texts for a vehicle.
 */
export async function getSavedPostTexts(vehicleId: string) {
  const { tenant } = await getTenant()

  return db
    .select()
    .from(aiGeneratedTexts)
    .where(
      and(
        eq(aiGeneratedTexts.vehicleId, vehicleId),
        eq(aiGeneratedTexts.tenantId, tenant.id),
        eq(aiGeneratedTexts.kind, 'post'),
      ),
    )
    .orderBy(desc(aiGeneratedTexts.createdAt))
    .limit(10)
}

// --- Internal ---

async function callAiDescription(
  tenantId: string,
  vehicle: Vehicle,
  opts: { userId: string; vehicleId?: string },
): Promise<GenerateResult> {
  const cost = CREDIT_COSTS.ai_description!
  const debit = await debitCredits(
    tenantId,
    'ai_description',
    cost,
    `Descrição IA: ${vehicle.brand} ${vehicle.model} ${vehicle.yearModel}`,
  )

  if (!debit.success) return debit

  const excludeAngles = opts.vehicleId
    ? await getLastAngles(opts.vehicleId, 'description')
    : []

  const { system, user, angle, promptVersion } = buildDescriptionPrompt(
    vehicle,
    { excludeAngles },
  )

  const startedAt = Date.now()
  const completion = await openai.chat.completions.create({
    model: AI_MODEL,
    temperature: DESCRIPTION_TEMPERATURE,
    max_tokens: DESCRIPTION_MAX_TOKENS,
    seed: Math.floor(Math.random() * 1_000_000_000),
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  })

  const latencyMs = Date.now() - startedAt
  const description = completion.choices[0]?.message?.content?.trim()

  if (!description) {
    return { success: false, error: 'Falha ao gerar descrição' }
  }

  if (opts.vehicleId) {
    const tokensInput = completion.usage?.prompt_tokens ?? null
    const tokensOutput = completion.usage?.completion_tokens ?? null
    const costUsd =
      tokensInput != null && tokensOutput != null
        ? calculateCostUsd(AI_MODEL, tokensInput, tokensOutput)
        : null

    await db.insert(aiGeneratedTexts).values({
      vehicleId: opts.vehicleId,
      tenantId,
      userId: opts.userId,
      kind: 'description',
      text: description,
      model: AI_MODEL,
      temperature: DESCRIPTION_TEMPERATURE,
      maxTokens: DESCRIPTION_MAX_TOKENS,
      promptVersion,
      angle,
      tokensInput,
      tokensOutput,
      latencyMs,
      costUsd: costUsd != null ? costUsd.toFixed(6) : null,
    })
  }

  return {
    success: true,
    description,
    balanceAfter: debit.balanceAfter,
  }
}

async function getLastAngles(
  vehicleId: string,
  kind: 'description' | 'post',
): Promise<string[]> {
  const rows = await db
    .select({ angle: aiGeneratedTexts.angle })
    .from(aiGeneratedTexts)
    .where(
      and(
        eq(aiGeneratedTexts.vehicleId, vehicleId),
        eq(aiGeneratedTexts.kind, kind),
      ),
    )
    .orderBy(desc(aiGeneratedTexts.createdAt))
    .limit(1)

  return rows[0]?.angle ? [rows[0].angle] : []
}
