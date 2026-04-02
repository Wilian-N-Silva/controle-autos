'use server'

import { db } from '@/db'
import { tenantDomains } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { domainSchema } from '@/lib/schemas/domain'
import { nanoid } from 'nanoid'
import { eq, and, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import type { TenantDomain } from '@/types'

export async function getDomains(tenantId: string): Promise<TenantDomain[]> {
  return db.query.tenantDomains.findMany({
    where: eq(tenantDomains.tenantId, tenantId),
    orderBy: [desc(tenantDomains.createdAt)],
  })
}

export async function addDomain(
  domain: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { tenant } = await getTenant()

    const parsed = domainSchema.parse({ domain })

    // Check uniqueness
    const existing = await db.query.tenantDomains.findFirst({
      where: eq(tenantDomains.domain, parsed.domain),
    })
    if (existing) {
      return { success: false, error: 'Este domínio já está cadastrado' }
    }

    // Check if tenant already has an active or pending domain (RF-008)
    const activeDomain = await db.query.tenantDomains.findFirst({
      where: and(
        eq(tenantDomains.tenantId, tenant.id),
        eq(tenantDomains.status, 'active'),
      ),
    })
    if (activeDomain) {
      return {
        success: false,
        error: 'Você já possui um domínio ativo. Remova-o antes de adicionar outro.',
      }
    }

    const verificationToken = nanoid(16)

    await db.insert(tenantDomains).values({
      tenantId: tenant.id,
      domain: parsed.domain,
      verificationToken,
    })

    revalidatePath('/settings')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro ao adicionar domínio',
    }
  }
}

export async function removeDomain(
  domainId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { tenant } = await getTenant()

    await db
      .delete(tenantDomains)
      .where(
        and(
          eq(tenantDomains.id, domainId),
          eq(tenantDomains.tenantId, tenant.id),
        ),
      )

    revalidatePath('/settings')
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro ao remover domínio',
    }
  }
}
