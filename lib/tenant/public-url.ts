import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { tenantDomains } from '@/db/schema/tenant-domains'

type TenantLike = { id: string; slug: string }

export async function getTenantCustomDomain(
  tenantId: string,
): Promise<string | null> {
  const row = await db.query.tenantDomains.findFirst({
    where: and(
      eq(tenantDomains.tenantId, tenantId),
      eq(tenantDomains.status, 'active'),
    ),
    columns: { domain: true },
  })
  return row?.domain ?? null
}

import { buildStorefrontUrl } from './url-builder'
export { buildStorefrontUrl }

export async function getStorefrontUrl(
  tenant: TenantLike,
  pathname?: string,
): Promise<string> {
  const customDomain = await getTenantCustomDomain(tenant.id)
  return buildStorefrontUrl({ customDomain, slug: tenant.slug, pathname })
}
