import { db } from '@/db'
import { vehicles } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { track } from '@/lib/analytics/track'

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

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  const incomingSearch = new URL(request.url).search
  const targetUrl = `${protocol}://${vehicle.tenant.slug}.${rootDomain}/veiculo/${vehicle.slug}${incomingSearch}`

  track({
    tenantId: vehicle.tenant.id,
    eventType: 'short_link_visit',
    vehicleId: vehicle.id,
    path: `/v/${code}`,
    metadata: { shortCode: code },
  })

  redirect(targetUrl)
}
