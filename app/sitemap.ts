import type { MetadataRoute } from 'next'
import { db } from '@/db'
import { tenants, vehicles } from '@/db/schema'
import { tenantDomains } from '@/db/schema/tenant-domains'
import { eq, and, inArray } from 'drizzle-orm'
import { buildStorefrontUrl } from '@/lib/tenant/public-url'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const allTenants = await db.query.tenants.findMany({
    where: eq(tenants.subscriptionStatus, 'active'),
  })

  const activeDomains = await db.query.tenantDomains.findMany({
    where: eq(tenantDomains.status, 'active'),
    columns: { tenantId: true, domain: true },
  })
  const domainByTenant = new Map(
    activeDomains.map((d) => [d.tenantId, d.domain]),
  )

  const entries: MetadataRoute.Sitemap = []

  for (const tenant of allTenants) {
    const baseUrl = buildStorefrontUrl({
      customDomain: domainByTenant.get(tenant.id) ?? null,
      slug: tenant.slug,
    })

    entries.push({
      url: baseUrl,
      lastModified: tenant.updatedAt,
      changeFrequency: 'daily',
      priority: 0.8,
    })

    const tenantVehicles = await db.query.vehicles.findMany({
      where: and(
        eq(vehicles.tenantId, tenant.id),
        inArray(vehicles.status, ['available', 'reserved']),
      ),
      columns: { slug: true, updatedAt: true },
    })

    for (const v of tenantVehicles) {
      entries.push({
        url: `${baseUrl}/veiculo/${v.slug}`,
        lastModified: v.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.9,
      })
    }
  }

  return entries
}
