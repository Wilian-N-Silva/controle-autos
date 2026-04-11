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

export function buildStorefrontUrl(opts: {
  customDomain: string | null | undefined
  slug: string
  pathname?: string
}): string {
  const { customDomain, slug, pathname = '' } = opts
  const path = pathname
    ? pathname.startsWith('/')
      ? pathname
      : `/${pathname}`
    : ''

  if (customDomain) {
    return `https://${customDomain}${path}`
  }

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  return `${protocol}://${slug}.${rootDomain}${path}`
}

export async function getStorefrontUrl(
  tenant: TenantLike,
  pathname?: string,
): Promise<string> {
  const customDomain = await getTenantCustomDomain(tenant.id)
  return buildStorefrontUrl({ customDomain, slug: tenant.slug, pathname })
}
