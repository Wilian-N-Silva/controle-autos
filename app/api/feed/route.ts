import { type NextRequest, NextResponse } from 'next/server'
import { buildVehicleFeedResponse } from '@/lib/feed/vehicle-feed'
import { resolveFeedSlugFromHost } from '@/lib/tenant/feed-host'

export async function GET(request: NextRequest) {
  const slug = await resolveFeedSlugFromHost(request.headers.get('host') ?? '')

  if (!slug) {
    return new NextResponse('<error>Feed tenant not found</error>', {
      status: 404,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    })
  }

  return buildVehicleFeedResponse(slug)
}
