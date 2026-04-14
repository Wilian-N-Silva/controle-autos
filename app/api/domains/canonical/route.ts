import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { tenantDomains, tenants } from '@/db/schema'
import { isValidInternalToken } from '@/lib/security/internal-token'
import { eq, and } from 'drizzle-orm'

/**
 * Internal API for middleware: given a tenant slug, return the active custom
 * domain (if any) so requests to the controle.autos subdomain can be redirected
 * to the tenant's canonical domain. Not meant for public use.
 */
export async function GET(request: NextRequest) {
  const expectedToken =
    process.env.INTERNAL_DOMAIN_RESOLVE_TOKEN ?? process.env.BETTER_AUTH_SECRET
  const internalToken = request.headers.get('x-internal-token') ?? ''

  if (!expectedToken) {
    return NextResponse.json({ domain: null }, { status: 503 })
  }

  if (!isValidInternalToken(expectedToken, internalToken)) {
    return NextResponse.json({ domain: null }, { status: 401 })
  }

  const slug = request.nextUrl.searchParams.get('slug')?.trim().toLowerCase()
  if (!slug) {
    return NextResponse.json({ domain: null })
  }

  const record = await db
    .select({ domain: tenantDomains.domain })
    .from(tenantDomains)
    .innerJoin(tenants, eq(tenants.id, tenantDomains.tenantId))
    .where(and(eq(tenants.slug, slug), eq(tenantDomains.status, 'active')))
    .limit(1)

  return NextResponse.json(
    { domain: record[0]?.domain ?? null },
    {
      headers: { 'Cache-Control': 'no-store' },
    },
  )
}
