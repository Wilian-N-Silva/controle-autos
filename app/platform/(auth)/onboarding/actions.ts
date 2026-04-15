'use server'

import { db } from '@/db'
import { tenants, onboardingState } from '@/db/schema'
import * as authSchema from '@/db/schema/auth-schema'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { profileSchema } from '@/lib/schemas/profile'
import { redirect } from 'next/navigation'
import { and, eq, sql } from 'drizzle-orm'
import { PLAN_INITIAL_TOPUP_CREDITS } from '@/lib/credits/constants'
import { trackFunnelEvent } from '@/lib/analytics/funnel'
import { isValidCnpj, normalizeCnpj } from '@/lib/cnpj'

const RESERVED_SLUGS = new Set([
  'app',
  'www',
  'api',
  'admin',
  'mail',
  'blog',
  'docs',
  'help',
  'support',
  'status',
  'staging',
  'dev',
])

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

export async function checkSlug(slug: string): Promise<{ available: boolean }> {
  const normalized = slugify(slug)

  if (!normalized || normalized.length < 3) {
    return { available: false }
  }

  if (RESERVED_SLUGS.has(normalized)) {
    return { available: false }
  }

  const existing = await db.query.tenants.findFirst({
    where: eq(tenants.slug, normalized),
    columns: { id: true },
  })

  return { available: !existing }
}

async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session?.user) throw new Error('Não autenticado')
  return session
}

export type OnboardingData = {
  // Step 1 — Profile
  userName?: string
  userWhatsapp?: string
  // Step 2 — Store
  businessName?: string
  documentCnpj?: string
  addressCep?: string
  addressStreet?: string
  addressNumber?: string
  addressComplement?: string
  addressNeighborhood?: string
  addressCity?: string
  addressState?: string
  // Step 3 — Communication
  slug?: string
  unitWhatsapp?: string
  unitEmail?: string
  // Step 4 — Branding
  logoUrl?: string
  primaryColor?: string
  // Step 5 — Context
  referralSource?: string
  referralSourceOther?: string
  currentPlatforms?: string[]
}

export async function getOnboardingState() {
  const session = await getSession()

  let state = await db.query.onboardingState.findFirst({
    where: eq(onboardingState.userId, session.user.id),
  })

  if (!state) {
    const [created] = await db
      .insert(onboardingState)
      .values({ userId: session.user.id })
      .returning()
    state = created
  }

  // Check if tenant already exists (resume scenario)
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.ownerId, session.user.id),
    columns: { id: true },
  })

  return {
    ...state,
    data: (state.data ?? {}) as OnboardingData,
    hasTenant: !!tenant,
  }
}

export async function saveOnboardingStep(
  step: number,
  data: Partial<OnboardingData>,
): Promise<{ success: boolean; error?: string }> {
  const session = await getSession()

  const state = await db.query.onboardingState.findFirst({
    where: eq(onboardingState.userId, session.user.id),
  })

  if (!state) return { success: false, error: 'Estado de onboarding não encontrado' }

  const currentData = (state.data ?? {}) as OnboardingData
  const mergedData = { ...currentData, ...data }

  // Step 1: name + whatsapp required → save user name to Better Auth
  if (step === 1) {
    if (!data.userName?.trim()) return { success: false, error: 'Nome é obrigatório' }
    if (!data.userWhatsapp?.trim()) return { success: false, error: 'WhatsApp é obrigatório' }

    await db
      .update(authSchema.user)
      .set({ name: data.userName.trim(), updatedAt: new Date() })
      .where(eq(authSchema.user.id, session.user.id))
  }

  // Step 2: business name + CNPJ + address required → save to onboarding state only
  if (step === 2) {
    if (!data.businessName?.trim()) return { success: false, error: 'Nome da unidade é obrigatório' }

    const normalizedCnpj = data.documentCnpj ? normalizeCnpj(data.documentCnpj) : ''
    if (!isValidCnpj(normalizedCnpj)) return { success: false, error: 'CNPJ inválido' }

    if (!data.addressCep?.trim()) return { success: false, error: 'CEP é obrigatório' }
    if (!data.addressStreet?.trim()) return { success: false, error: 'Rua é obrigatória' }
    if (!data.addressCity?.trim()) return { success: false, error: 'Cidade é obrigatória' }
    if (!data.addressState?.trim()) return { success: false, error: 'Estado é obrigatório' }
  }

  // Step 3: slug required → create tenant with all merged data
  if (step === 3) {
    const slug = slugify(data.slug || mergedData.businessName || '')
    if (slug.length < 3) return { success: false, error: 'Endereço deve ter pelo menos 3 caracteres' }
    if (RESERVED_SLUGS.has(slug)) return { success: false, error: 'Este endereço não está disponível' }

    const slugTaken = await db.query.tenants.findFirst({
      where: eq(tenants.slug, slug),
      columns: { id: true },
    })
    if (slugTaken) return { success: false, error: 'Este endereço já está em uso' }

    mergedData.slug = slug

    const isNewStore = !!(mergedData as Record<string, unknown>).isNewStore

    // Check if tenant already exists (resume scenario — skip for new store creation)
    const shouldCreate = isNewStore || !(await db.query.tenants.findFirst({
      where: eq(tenants.ownerId, session.user.id),
      columns: { id: true },
    }))

    if (shouldCreate) {
      const now = new Date()
      const trialEndsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      const gracePeriodEndsAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)
      const dataRetentionDeadline = new Date(now.getTime() + 104 * 24 * 60 * 60 * 1000)

      await db.insert(tenants).values({
        ownerId: session.user.id,
        slug,
        businessName: (mergedData.businessName ?? '').trim(),
        documentCnpj: mergedData.documentCnpj ? normalizeCnpj(mergedData.documentCnpj) : null,
        phoneWhatsapp: data.unitWhatsapp?.trim() || mergedData.userWhatsapp || null,
        email: data.unitEmail?.trim() || session.user.email || null,
        addressCep: mergedData.addressCep?.trim() || null,
        addressStreet: mergedData.addressStreet?.trim() || null,
        addressNumber: mergedData.addressNumber?.trim() || null,
        addressComplement: mergedData.addressComplement?.trim() || null,
        addressNeighborhood: mergedData.addressNeighborhood?.trim() || null,
        addressCity: mergedData.addressCity?.trim() || null,
        addressState: mergedData.addressState?.trim() || null,
        planTier: 'test_drive',
        subscriptionStatus: 'trialing',
        billingCycle: 'trial',
        trialEndsAt,
        trialGracePeriodEndsAt: gracePeriodEndsAt,
        dataRetentionDeadline,
        plateSearchesLimit: 3,
        aiTopupCredits: PLAN_INITIAL_TOPUP_CREDITS['test_drive'],
      })
    }
  }

  // Advance step
  const nextStep = Math.max(state.currentStep, step + 1)

  await db
    .update(onboardingState)
    .set({
      currentStep: nextStep,
      data: mergedData,
      updatedAt: sql`now()`,
    })
    .where(eq(onboardingState.id, state.id))

  return { success: true }
}

export async function saveOptionalStep(
  step: number,
  data: Partial<OnboardingData>,
): Promise<{ success: boolean }> {
  const session = await getSession()

  const state = await db.query.onboardingState.findFirst({
    where: eq(onboardingState.userId, session.user.id),
  })

  if (!state) return { success: false }

  const currentData = (state.data ?? {}) as OnboardingData
  const mergedData = { ...currentData, ...data }

  // Update the tenant created during this onboarding flow
  const tenantSlug = mergedData.slug
  const tenant = tenantSlug
    ? await db.query.tenants.findFirst({
        where: and(
          eq(tenants.slug, tenantSlug),
          eq(tenants.ownerId, session.user.id),
        ),
        columns: { id: true },
      })
    : await db.query.tenants.findFirst({
        where: eq(tenants.ownerId, session.user.id),
        columns: { id: true },
      })

  if (tenant) {
    // Step 4: branding (logo + color)
    if (step === 4) {
      const branding = profileSchema
        .pick({ logoUrl: true, primaryColor: true })
        .parse({
          logoUrl: data.logoUrl,
          primaryColor: data.primaryColor,
        })

      await db
        .update(tenants)
        .set({
          logoUrl: branding.logoUrl ?? null,
          primaryColor: branding.primaryColor ?? null,
          updatedAt: sql`now()`,
        })
        .where(eq(tenants.id, tenant.id))
    }

    // Step 5: context (referral + platforms)
    if (step === 5) {
      const referral = data.referralSource === 'Outro'
        ? `Outro: ${data.referralSourceOther?.trim() || ''}`
        : data.referralSource?.trim() || null
      const platforms = data.currentPlatforms?.length
        ? data.currentPlatforms.join(', ')
        : null

      await db
        .update(tenants)
        .set({
          referralSource: referral,
          currentPlatform: platforms,
          updatedAt: sql`now()`,
        })
        .where(eq(tenants.id, tenant.id))
    }
  }

  const nextStep = Math.max(state.currentStep, step + 1)

  await db
    .update(onboardingState)
    .set({
      currentStep: nextStep,
      data: mergedData,
      updatedAt: sql`now()`,
    })
    .where(eq(onboardingState.id, state.id))

  return { success: true }
}

export async function completeOnboarding(
  redirectTo: '/vehicles' | '/vehicles/new' = '/vehicles',
): Promise<void> {
  const session = await getSession()

  // Mark onboarding state as completed
  await db
    .update(onboardingState)
    .set({ completedAt: sql`now()`, updatedAt: sql`now()` })
    .where(eq(onboardingState.userId, session.user.id))

  // Mark tenant as onboarding completed
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.ownerId, session.user.id),
    columns: { id: true, slug: true, businessName: true, email: true },
  })

  if (tenant) {
    await db
      .update(tenants)
      .set({ onboardingCompletedAt: sql`now()`, updatedAt: sql`now()` })
      .where(eq(tenants.id, tenant.id))

    trackFunnelEvent('onboarding_completed', {
      userId: session.user.id,
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
    })

    // Send welcome email asynchronously
    const recipientEmail = tenant.email || session.user.email
    if (recipientEmail) {
      const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
      const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
      const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN || `app.${rootDomain}`

      const { getStorefrontUrl } = await import('@/lib/tenant/public-url')
      const storefrontUrl = await getStorefrontUrl(tenant)

      import('@/lib/resend/send-welcome').then(({ sendWelcomeEmail }) =>
        sendWelcomeEmail({
          to: recipientEmail,
          businessName: tenant.businessName,
          dashboardUrl: `${protocol}://${appDomain}/vehicles`,
          storefrontUrl,
        }).catch(() => {}),
      )
    }
  }

  redirect(redirectTo)
}

export async function resetOnboardingForNewStore(): Promise<void> {
  const session = await getSession()

  const state = await db.query.onboardingState.findFirst({
    where: eq(onboardingState.userId, session.user.id),
  })

  if (state) {
    await db
      .update(onboardingState)
      .set({
        currentStep: 2,
        data: { isNewStore: true } as unknown as OnboardingData,
        completedAt: null,
        updatedAt: sql`now()`,
      })
      .where(eq(onboardingState.id, state.id))
  }
}

export async function skipToStep(step: number): Promise<void> {
  const session = await getSession()

  await db
    .update(onboardingState)
    .set({
      currentStep: step,
      updatedAt: sql`now()`,
    })
    .where(eq(onboardingState.userId, session.user.id))
}
