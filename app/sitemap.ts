import type { MetadataRoute } from 'next'
import { db } from '@/db'
import { tenants, vehicles } from '@/db/schema'
import { eq, and, inArray } from 'drizzle-orm'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'

  const allTenants = await db.query.tenants.findMany({
    where: eq(tenants.subscriptionStatus, 'active'),
  })

  const entries: MetadataRoute.Sitemap = []

  for (const tenant of allTenants) {
    const baseUrl = `${protocol}://${tenant.slug}.${rootDomain}`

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
