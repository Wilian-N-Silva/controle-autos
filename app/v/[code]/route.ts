import { db } from '@/db'
import { vehicles } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { track } from '@/lib/analytics/track'
import { getStorefrontUrl } from '@/lib/tenant/public-url'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params

  const vehicle = await db.query.vehicles.findFirst({
    where: eq(vehicles.shortCode, code),
    with: { tenant: { columns: { slug: true, id: true } } },
  })

  if (!vehicle || !vehicle.tenant) {
    redirect('/')
  }

  const incomingSearch = new URL(request.url).search
  const storefrontBase = await getStorefrontUrl(
    vehicle.tenant,
    `/veiculo/${vehicle.slug}`,
  )
  const targetUrl = `${storefrontBase}${incomingSearch}`

  track({
    tenantId: vehicle.tenant.id,
    eventType: 'short_link_visit',
    vehicleId: vehicle.id,
    path: `/v/${code}`,
    metadata: { shortCode: code },
  })

  redirect(targetUrl)
}
