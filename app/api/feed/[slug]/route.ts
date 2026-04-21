import { type NextRequest } from 'next/server'
import { buildVehicleFeedResponse } from '@/lib/feed/vehicle-feed'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  return buildVehicleFeedResponse(slug)
}
