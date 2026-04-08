import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { tenantDomains, tenants } from '@/db/schema'
import { eq, and } from 'drizzle-orm'

/**
 * Internal API for middleware to resolve custom domains → tenant slugs.
 * Not meant for public use — called by middleware only.
 */
export async function GET(request: NextRequest) {
  const domain = request.nextUrl.searchParams.get('domain')

  if (!domain) {
    return NextResponse.json({ slug: null })
  }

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

  if (!record?.tenant) {
    return NextResponse.json({ slug: null })
  }

  return NextResponse.json(
    { slug: record.tenant.slug },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
      },
    },
  )
}
