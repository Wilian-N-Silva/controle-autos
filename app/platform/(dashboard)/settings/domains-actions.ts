'use server'

import { db } from '@/db'
import { tenantDomains } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { domainSchema } from '@/lib/schemas/domain'
import { nanoid } from 'nanoid'
import { eq, and, desc, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import {
  addDomainToVercel,
  removeDomainFromVercel,
  verifyDomainOnVercel,
  getDomainConfig,
} from '@/lib/vercel/domains'
import { logOperationalEvent } from '@/lib/security/audit'
import type { TenantDomain } from '@/types'

const DOMAIN_ENTITLEMENTS: Record<string, 'included' | 'addon' | 'locked'> = {
  turbo: 'included',
  start: 'addon',
  test_drive: 'locked',
}

export async function getDomains(): Promise<TenantDomain[]> {
  const { tenant } = await getTenant()
  return db.query.tenantDomains.findMany({
    where: eq(tenantDomains.tenantId, tenant.id),
    orderBy: [desc(tenantDomains.createdAt)],
  })
}

export async function getDomainEntitlement(): Promise<'included' | 'addon' | 'locked'> {
  const { tenant } = await getTenant()
  return DOMAIN_ENTITLEMENTS[tenant.planTier] ?? 'locked'
}

export async function addDomain(
  domain: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { tenant } = await getTenant()

    // Check entitlement
    const entitlement = DOMAIN_ENTITLEMENTS[tenant.planTier] ?? 'locked'
    if (entitlement === 'locked') {
      return { success: false, error: 'Domínio personalizado não disponível no plano Test Drive. Faça upgrade para usar esta funcionalidade.' }
    }

    const parsed = domainSchema.parse({ domain })

    // Check uniqueness
    const existing = await db.query.tenantDomains.findFirst({
      where: eq(tenantDomains.domain, parsed.domain),
    })
    if (existing) {
      return { success: false, error: 'Este domínio já está cadastrado' }
    }

    // Check if tenant already has an active or pending domain
    const activeDomain = await db.query.tenantDomains.findFirst({
      where: and(
        eq(tenantDomains.tenantId, tenant.id),
      ),
    })
    if (activeDomain) {
      return {
        success: false,
        error: 'Você já possui um domínio cadastrado. Remova-o antes de adicionar outro.',
      }
    }

    // Add to Vercel
    await addDomainToVercel(parsed.domain)

    const verificationToken = nanoid(16)

    await db.insert(tenantDomains).values({
      tenantId: tenant.id,
      domain: parsed.domain,
      verificationToken,
    })

    revalidatePath('/settings')
    return { success: true }
  } catch (error) {
    logOperationalEvent('domain_error', {
      action: 'addDomain',
      domain,
      error: error instanceof Error ? error.message : String(error),
    })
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

    // Find the domain record first to get the domain name
    const domainRecord = await db.query.tenantDomains.findFirst({
      where: and(
        eq(tenantDomains.id, domainId),
        eq(tenantDomains.tenantId, tenant.id),
      ),
    })

    if (!domainRecord) {
      return { success: false, error: 'Domínio não encontrado' }
    }

    // Remove from Vercel
    try {
      await removeDomainFromVercel(domainRecord.domain)
    } catch {
      // Domain may not exist on Vercel — proceed with local removal
    }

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
    logOperationalEvent('domain_error', {
      action: 'removeDomain',
      domainId,
      error: error instanceof Error ? error.message : String(error),
    })
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro ao remover domínio',
    }
  }
}

export type VerifyResult = {
  success: boolean
  status: 'active' | 'pending' | 'failed'
  error?: string
  dnsRecords?: { type: string; name: string; value: string }[]
}

export async function verifyDomain(domainId: string): Promise<VerifyResult> {
  try {
    const { tenant } = await getTenant()

    const domainRecord = await db.query.tenantDomains.findFirst({
      where: and(
        eq(tenantDomains.id, domainId),
        eq(tenantDomains.tenantId, tenant.id),
      ),
    })

    if (!domainRecord) {
      return { success: false, status: 'failed', error: 'Domínio não encontrado' }
    }

    // Check DNS configuration
    const [config, vercelInfo] = await Promise.all([
      getDomainConfig(domainRecord.domain),
      verifyDomainOnVercel(domainRecord.domain),
    ])

    const isVerified = vercelInfo.verified && !config.misconfigured

    if (isVerified) {
      await db
        .update(tenantDomains)
        .set({
          status: 'active',
          verifiedAt: sql`now()`,
          lastCheckAt: sql`now()`,
          updatedAt: sql`now()`,
        })
        .where(
          and(
            eq(tenantDomains.id, domainId),
            eq(tenantDomains.tenantId, tenant.id),
          ),
        )

      revalidatePath('/settings')
      return { success: true, status: 'active' }
    }

    // Not yet verified — return DNS instructions
    await db
      .update(tenantDomains)
      .set({ lastCheckAt: sql`now()`, updatedAt: sql`now()` })
      .where(
        and(
          eq(tenantDomains.id, domainId),
          eq(tenantDomains.tenantId, tenant.id),
        ),
      )

    const dnsRecords: { type: string; name: string; value: string }[] = []

    if (vercelInfo.verification?.length) {
      for (const v of vercelInfo.verification) {
        dnsRecords.push({ type: v.type, name: v.domain, value: v.value })
      }
    }

    // Always show the main CNAME/A record instruction
    const isApex = !domainRecord.domain.includes('.') ||
      domainRecord.domain.split('.').length === 2

    if (isApex) {
      dnsRecords.push({ type: 'A', name: '@', value: '76.76.21.21' })
    } else {
      dnsRecords.push({ type: 'CNAME', name: domainRecord.domain, value: 'cname.vercel-dns.com' })
    }

    revalidatePath('/settings')
    return {
      success: true,
      status: 'pending',
      dnsRecords,
    }
  } catch (error) {
    logOperationalEvent('domain_error', {
      action: 'verifyDomain',
      domainId,
      error: error instanceof Error ? error.message : String(error),
    })
    return {
      success: false,
      status: 'failed',
      error: error instanceof Error ? error.message : 'Erro ao verificar domínio',
    }
  }
}
