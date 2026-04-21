import { NextResponse } from 'next/server'
import { db } from '@/db'
import { tenants, vehicles } from '@/db/schema'
import { getStorefrontStatus } from '@/lib/entitlements/storefront'
import { maskLicensePlate } from '@/lib/security/mask-license-plate'
import { buildTenantHostname } from '@/lib/tenant/url-builder'
import { and, desc, eq, inArray } from 'drizzle-orm'

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function xmlResponse(
  body: string,
  status: number,
  cacheControl: string,
): NextResponse {
  return new NextResponse(body, {
    status,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': cacheControl,
    },
  })
}

function formatFuel(fuel: string): string {
  const map: Record<string, string> = {
    gasoline: 'Gasolina',
    ethanol: 'Etanol',
    flex: 'Flex',
    diesel: 'Diesel',
    electric: 'Eletrico',
    hybrid: 'Hibrido',
    gas_ngv: 'GNV',
  }
  return map[fuel] ?? fuel
}

function formatTransmission(t: string): string {
  const map: Record<string, string> = {
    manual: 'Manual',
    automatic: 'Automatico',
    automated: 'Automatizado',
    cvt: 'CVT',
    other: 'Outro',
  }
  return map[t] ?? t
}

export async function buildVehicleFeedResponse(slug: string): Promise<NextResponse> {
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.slug, slug),
    columns: {
      id: true,
      businessName: true,
      slug: true,
      planTier: true,
      trialEndsAt: true,
      trialGracePeriodEndsAt: true,
      subscriptionStatus: true,
      cancelsAt: true,
    },
  })

  if (!tenant) {
    return xmlResponse('<error>Tenant not found</error>', 404, 'no-store')
  }

  const status = getStorefrontStatus(tenant)
  if (status === 'unavailable') {
    return xmlResponse('<error>Feed unavailable</error>', 404, 'no-store')
  }

  const items = await db.query.vehicles.findMany({
    where: and(
      eq(vehicles.tenantId, tenant.id),
      inArray(vehicles.status, ['available', 'reserved']),
    ),
    orderBy: [desc(vehicles.createdAt)],
  })

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  const storeUrl = `${protocol}://${buildTenantHostname(tenant.slug, rootDomain)}`

  const vehicleNodes = items
    .map((v) => {
      const photos = (v.photos as string[]) ?? []
      const photoNodes = photos
        .map((url, i) => `      <photo position="${i + 1}">${escapeXml(url)}</photo>`)
        .join('\n')

      return `  <vehicle>
    <id>${escapeXml(v.id)}</id>
    <title>${escapeXml(v.title)}</title>
    <brand>${escapeXml(v.brand)}</brand>
    <model>${escapeXml(v.model)}</model>
    <version>${escapeXml(v.version)}</version>
    <year_manufacture>${v.yearManufacture}</year_manufacture>
    <year_model>${v.yearModel}</year_model>
    <color>${escapeXml(v.color)}</color>
    <fuel>${escapeXml(formatFuel(v.fuelType))}</fuel>
    <transmission>${escapeXml(formatTransmission(v.transmissionType))}</transmission>
    <mileage>${v.usageValue ?? 0}</mileage>
    <price>${v.price}</price>${v.promotionalPrice ? `\n    <promotional_price>${v.promotionalPrice}</promotional_price>` : ''}
    <type>${escapeXml(v.type)}</type>
    <body_type>${escapeXml(v.bodyType)}</body_type>
    <license_plate>${escapeXml(maskLicensePlate(v.licensePlate))}</license_plate>
    <armored>${v.armored ? 'true' : 'false'}</armored>
    <status>${escapeXml(v.status)}</status>
    <url>${escapeXml(`${storeUrl}/veiculo/${v.slug}`)}</url>
    <description>${escapeXml(v.aiDescription ?? '')}</description>
    <photos>
${photoNodes}
    </photos>
  </vehicle>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<inventory dealer="${escapeXml(tenant.businessName)}" total="${items.length}" generated="${new Date().toISOString()}">
${vehicleNodes}
</inventory>`

  return xmlResponse(xml, 200, 'public, max-age=3600, s-maxage=3600')
}
