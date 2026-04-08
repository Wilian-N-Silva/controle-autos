'use server'

import { db } from '@/db'
import { tenants } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { trackingTagsSchema } from '@/lib/schemas/tracking-tags'
import { eq, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import type { TenantConfig } from '@/types'

export async function updateProfile(data: {
  logoUrl?: string
  faviconUrl?: string
  primaryColor?: string
  phoneWhatsapp?: string
  email?: string
  socialLinks?: Record<string, string>
}): Promise<{ success: boolean; error?: string }> {
  try {
    const { tenant } = await getTenant()

    await db
      .update(tenants)
      .set({
        logoUrl: data.logoUrl?.trim() || null,
        faviconUrl: data.faviconUrl?.trim() || null,
        primaryColor: data.primaryColor?.trim() || null,
        phoneWhatsapp: data.phoneWhatsapp?.trim() || null,
        email: data.email?.trim() || null,
        socialLinks: data.socialLinks && Object.keys(data.socialLinks).length > 0
          ? data.socialLinks
          : null,
        updatedAt: sql`now()`,
      })
      .where(eq(tenants.id, tenant.id))

    revalidatePath('/settings')
    revalidatePath('/')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro ao salvar',
    }
  }
}

export async function updateTrackingTags(data: {
  gtmId?: string
  gaId?: string
  metaPixelId?: string
}): Promise<{ success: boolean; error?: string }> {
  try {
    const { tenant } = await getTenant()

    const parsed = trackingTagsSchema.parse(data)

    // Merge into existing config to preserve other keys (post_template, etc.)
    const existingConfig = (tenant.config as TenantConfig) ?? {}
    const updatedConfig: TenantConfig = {
      ...existingConfig,
      gtmId: parsed.gtmId || undefined,
      gaId: parsed.gaId || undefined,
      metaPixelId: parsed.metaPixelId || undefined,
    }

    await db
      .update(tenants)
      .set({ config: updatedConfig, updatedAt: sql`now()` })
      .where(eq(tenants.id, tenant.id))

    revalidatePath('/settings')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro ao salvar',
    }
  }
}
