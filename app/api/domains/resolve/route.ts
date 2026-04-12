import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { tenantDomains } from '@/db/schema'
import { logSecurityEvent } from '@/lib/security/audit'
import { isSafeCustomDomain, normalizeDomain } from '@/lib/security/domain'
import { isValidInternalToken } from '@/lib/security/internal-token'
import { eq, and } from 'drizzle-orm'

/**
 * Internal API for middleware to resolve custom domains → tenant slugs.
 * Not meant for public use — called by middleware only.
 */
export async function GET(request: NextRequest) {
  const expectedToken =
    process.env.INTERNAL_DOMAIN_RESOLVE_TOKEN ?? process.env.BETTER_AUTH_SECRET
  const internalToken = request.headers.get('x-internal-token') ?? ''

  if (!expectedToken) {
    await logSecurityEvent(
      'domain_resolve_missing_internal_secret',
      { path: request.nextUrl.pathname },
      request,
    )
    return NextResponse.json({ slug: null }, { status: 503 })
  }

  if (!isValidInternalToken(expectedToken, internalToken)) {
    await logSecurityEvent(
      'domain_resolve_invalid_token',
      {
        path: request.nextUrl.pathname,
        domain: request.nextUrl.searchParams.get('domain')?.trim().toLowerCase() ?? null,
      },
      request,
    )
    return NextResponse.json({ slug: null }, { status: 401 })
  }

  const domainParam = request.nextUrl.searchParams.get('domain')
  const domain = domainParam ? normalizeDomain(domainParam) : null

  if (!domain) {
    return NextResponse.json({ slug: null })
  }

  if (!isSafeCustomDomain(domain)) {
    return NextResponse.json({ slug: null }, { status: 400 })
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
        'Cache-Control': 'no-store',
      },
    },
  )
}
