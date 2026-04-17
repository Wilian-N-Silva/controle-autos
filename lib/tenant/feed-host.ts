import { db } from '@/db'
import { tenantDomains } from '@/db/schema'
import { isSafeCustomDomain, normalizeDomain } from '@/lib/security/domain'
import { and, eq } from 'drizzle-orm'

const RESERVED_SUBDOMAINS = new Set(['app', 'ajuda', 'www'])

function hostnameFromHost(host: string): string {
  return host.split(':')[0]?.trim().toLowerCase() ?? ''
}

export async function resolveFeedSlugFromHost(host: string): Promise<string | null> {
  const hostname = hostnameFromHost(host)
  if (!hostname) return null

  if (hostname.includes('.localhost')) {
    const slug = hostname.split('.')[0]
    return slug && !RESERVED_SUBDOMAINS.has(slug) ? slug : null
  }

  if (hostname.includes('---') && hostname.endsWith('.vercel.app')) {
    const slug = hostname.split('---')[0]
    return slug && !RESERVED_SUBDOMAINS.has(slug) ? slug : null
  }

  const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000')
    .split(':')[0]
    .toLowerCase()

  if (
    hostname !== rootDomain &&
    hostname !== `www.${rootDomain}` &&
    hostname.endsWith(`.${rootDomain}`)
  ) {
    const slug = hostname.replace(`.${rootDomain}`, '')
    return slug && !RESERVED_SUBDOMAINS.has(slug) ? slug : null
  }

  const domain = normalizeDomain(hostname)
  if (!isSafeCustomDomain(domain)) return null

  const record = await db.query.tenantDomains.findFirst({
    where: and(
      eq(tenantDomains.domain, domain),
      eq(tenantDomains.status, 'active'),
    ),
    with: {
      tenant: {
        columns: { slug: true },
      },
    },
  })

  return record?.tenant?.slug ?? null
}
