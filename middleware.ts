import { type NextRequest, NextResponse } from 'next/server'
import { nanoid } from 'nanoid'

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
const COOKIE_MAX_AGE = 30 * 24 * 60 * 60 // 30 days
const INTERNAL_DOMAIN_RESOLVE_TOKEN =
  process.env.INTERNAL_DOMAIN_RESOLVE_TOKEN ?? process.env.BETTER_AUTH_SECRET ?? ''

// Surface at cold start so Vercel logs show whether edge middleware can read
// the token. If both envs are missing here but the API route has them, the
// /api/domains/resolve call will 401 with domain_resolve_invalid_token.
if (!INTERNAL_DOMAIN_RESOLVE_TOKEN) {
  console.error(
    '[middleware] INTERNAL_DOMAIN_RESOLVE_TOKEN and BETTER_AUTH_SECRET are both unavailable — custom domain resolution will fail.',
  )
}

function buildContentSecurityPolicy(request: NextRequest): string {
  const { pathname } = request.nextUrl
  const subdomain = extractSubdomain(request)
  const isStorefront = Boolean(subdomain && subdomain !== 'app')
  const isHelp = pathname.startsWith('/ajuda') || subdomain === 'ajuda'
  const isDashboardQrPrint =
    subdomain === 'app' && /^\/vehicles\/[^/]+\/qr\/?$/.test(pathname)
  const isDevelopment = process.env.NODE_ENV !== 'production'

  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(isDashboardQrPrint ? ["'wasm-unsafe-eval'"] : []),
    ...(isDevelopment ? ["'unsafe-eval'"] : []),
    ...(isStorefront
      ? ['https://www.googletagmanager.com', 'https://connect.facebook.net']
      : []),
  ]

  const frameSrc = [
    "'self'",
    'blob:',
    ...(isStorefront ? ['https://www.googletagmanager.com'] : []),
    ...(isHelp ? ['https://www.youtube.com'] : []),
  ]

  const connectSrc = [
    "'self'",
    'https:',
    ...(isDevelopment ? ['ws:', 'wss:'] : []),
  ]

  return [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https:",
    `connect-src ${connectSrc.join(' ')}`,
    `frame-src ${frameSrc.join(' ')}`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join('; ')
}

function withSecurityHeaders(
  request: NextRequest,
  response: NextResponse,
): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=()',
  )
  response.headers.set('Content-Security-Policy', buildContentSecurityPolicy(request))
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload',
    )
  }
  return response
}

function detectDeviceType(ua: string): 'mobile' | 'tablet' | 'desktop' {
  if (/Mobile|Android.*Mobile|iPhone|iPod/.test(ua)) return 'mobile'
  if (/iPad|Android(?!.*Mobile)|Tablet/.test(ua)) return 'tablet'
  return 'desktop'
}

function attachStorefrontCookies(request: NextRequest, response: NextResponse) {
  const cookieOpts = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  }

  // Session ID
  const existingSession = request.cookies.get('_ca_sid')?.value
  if (!existingSession) {
    const sessionId = nanoid(21)
    response.cookies.set('_ca_sid', sessionId, cookieOpts)

    // Referrer — only capture on first visit (new session)
    const referrer = request.headers.get('referer')
    if (referrer) {
      response.cookies.set('_ca_ref', referrer, cookieOpts)
    }
  }

  // UTM parameters — capture on first visit with UTMs, don't overwrite
  if (!request.cookies.get('_ca_utm')?.value) {
    const url = new URL(request.url)
    const utm: Record<string, string> = {}
    for (const key of UTM_KEYS) {
      const val = url.searchParams.get(key)
      if (val) utm[key] = val
    }
    if (Object.keys(utm).length > 0) {
      response.cookies.set('_ca_utm', JSON.stringify(utm), cookieOpts)
    }
  }

  // Device type
  if (!request.cookies.get('_ca_dev')?.value) {
    const ua = request.headers.get('user-agent') || ''
    response.cookies.set('_ca_dev', detectDeviceType(ua), cookieOpts)
  }

  return response
}

function extractSubdomain(request: NextRequest): string | null {
  const url = request.url
  const host = request.headers.get('host') || ''
  const hostname = host.split(':')[0]

  // Local development environment
  if (url.includes('localhost') || url.includes('127.0.0.1')) {
    // Try to extract subdomain from the full URL
    const fullUrlMatch = url.match(/http:\/\/([^.]+)\.localhost/)
    if (fullUrlMatch && fullUrlMatch[1]) {
      return fullUrlMatch[1]
    }

    // Fallback to host header approach
    if (hostname.includes('.localhost')) {
      return hostname.split('.')[0]
    }

    return null
  }

  // Production environment
  const rootDomainFormatted =
    (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000').split(':')[0]

  // Handle preview deployment URLs (tenant---branch-name.vercel.app)
  if (hostname.includes('---') && hostname.endsWith('.vercel.app')) {
    const parts = hostname.split('---')
    return parts.length > 0 ? parts[0] : null
  }

  // Regular subdomain detection
  const isSubdomain =
    hostname !== rootDomainFormatted &&
    hostname !== `www.${rootDomainFormatted}` &&
    hostname.endsWith(`.${rootDomainFormatted}`)

  return isSubdomain ? hostname.replace(`.${rootDomainFormatted}`, '') : null
}

/** Lightweight cookie check — full session verification happens in layouts/actions */
function hasSessionCookie(request: NextRequest): boolean {
  // Better Auth prefixes the cookie with `__Secure-` on HTTPS (prod). Check both.
  return !!(
    request.cookies.get('better-auth.session_token')?.value ||
    request.cookies.get('__Secure-better-auth.session_token')?.value
  )
}

// In-memory cache for custom domain → slug resolution (5-minute TTL)
const domainCache = new Map<string, { slug: string | null; expiresAt: number }>()
const canonicalCache = new Map<string, { domain: string | null; expiresAt: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

async function resolveCustomDomain(
  host: string,
  request: NextRequest,
): Promise<string | null> {
  const now = Date.now()
  const cached = domainCache.get(host)
  if (cached && cached.expiresAt > now) {
    return cached.slug
  }

  try {
    const resolveUrl = new URL('/api/domains/resolve', request.url)
    resolveUrl.searchParams.set('domain', host)
    const res = await fetch(resolveUrl.toString(), {
      headers: {
        'x-internal-token': INTERNAL_DOMAIN_RESOLVE_TOKEN,
      },
    })
    if (!res.ok) return null
    const { slug } = await res.json()
    domainCache.set(host, { slug, expiresAt: now + CACHE_TTL })
    return slug
  } catch {
    return null
  }
}

async function getCanonicalDomain(
  slug: string,
  request: NextRequest,
): Promise<string | null> {
  const now = Date.now()
  const cached = canonicalCache.get(slug)
  if (cached && cached.expiresAt > now) {
    return cached.domain
  }

  try {
    const url = new URL('/api/domains/canonical', request.url)
    url.searchParams.set('slug', slug)
    const res = await fetch(url.toString(), {
      headers: { 'x-internal-token': INTERNAL_DOMAIN_RESOLVE_TOKEN },
    })
    if (!res.ok) return null
    const { domain } = await res.json()
    canonicalCache.set(slug, { domain, expiresAt: now + CACHE_TTL })
    return domain
  } catch {
    return null
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const subdomain = extractSubdomain(request)

  // Tenant subdomain XML feed: rewrite /api/feed → /api/feed/[slug]
  if (
    subdomain &&
    subdomain !== 'app' &&
    pathname === '/api/feed'
  ) {
    return withSecurityHeaders(request, NextResponse.rewrite(
      new URL(`/api/feed/${subdomain}`, request.url),
    ))
  }

  // Reserved subdomains — rewrite to root-level routes
  if (subdomain === 'ajuda') {
    // Strip /ajuda prefix from URL so it stays clean (redirect, not rewrite)
    if (pathname.startsWith('/ajuda')) {
      const cleanPath = pathname.replace(/^\/ajuda/, '') || '/'
      return withSecurityHeaders(request, NextResponse.redirect(new URL(cleanPath, request.url)))
    }
    return withSecurityHeaders(
      request,
      NextResponse.rewrite(new URL(`/ajuda${pathname === '/' ? '' : pathname}`, request.url)),
    )
  }

  // Allow internals and static directly
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/uploads')
  ) {
    return withSecurityHeaders(request, NextResponse.next())
  }

  // === Special handling for the admin subdomain "app" ===
  if (subdomain === 'app') {
    const isAuthenticated = hasSessionCookie(request)

    // Auth pages: /login, /signup, /forgot-password, /reset-password, /verify-email
    const authPages = ['/login', '/signup', '/forgot-password', '/reset-password', '/verify-email']
    if (authPages.includes(pathname)) {
      if (isAuthenticated) {
        return withSecurityHeaders(request, NextResponse.redirect(new URL('/', request.url)))
      }
      const url = request.nextUrl.clone()
      url.pathname = `/platform${pathname}`
      return withSecurityHeaders(request, NextResponse.rewrite(url))
    }

    // Onboarding: must be authenticated
    if (pathname === '/onboarding') {
      if (!isAuthenticated) {
        return withSecurityHeaders(request, NextResponse.redirect(new URL('/login', request.url)))
      }
      return withSecurityHeaders(request, NextResponse.rewrite(new URL('/platform/onboarding', request.url)))
    }

    // All other app routes: require authentication
    if (!isAuthenticated) {
      return withSecurityHeaders(request, NextResponse.redirect(new URL('/login', request.url)))
    }

    // Admin routes → rewrite to /platform/admin/...
    if (pathname.startsWith('/admin')) {
      const url = request.nextUrl.clone()
      url.pathname = `/platform${pathname}`
      return withSecurityHeaders(request, NextResponse.rewrite(url))
    }

    if (pathname === '/') {
      const url = request.nextUrl.clone()
      url.pathname = '/platform'
      return withSecurityHeaders(request, NextResponse.rewrite(url))
    }

    const url = request.nextUrl.clone()
    url.pathname = `/platform${pathname}`
    return withSecurityHeaders(request, NextResponse.rewrite(url))
  }

  // === Tenant handling (e.g. unidadedojoao.localhost) ===
  if (subdomain) {
    // Block access to admin page from tenant subdomains (if needed)
    if (pathname.startsWith('/admin')) {
      return withSecurityHeaders(request, NextResponse.redirect(new URL('/', request.url)))
    }

    // Canonical domain redirect: if this tenant has an active custom domain,
    // 302 to preserve SEO/branding. 302 (not 301) during Closed Launch so we
    // can back out if the custom domain breaks without cached redirects
    // stranding users. Skipped on localhost and Vercel preview hosts so local
    // development and preview deployments remain reachable via subdomain.
    const requestHost = request.headers.get('host') || ''
    const isLocal = requestHost.includes('localhost')
    const isVercelPreview = requestHost.endsWith('.vercel.app')
    if (!isLocal && !isVercelPreview) {
      const canonical = await getCanonicalDomain(subdomain, request)
      if (canonical) {
        const protocol = request.url.startsWith('https') ? 'https' : 'http'
        const canonicalUrl = new URL(
          `${protocol}://${canonical}${pathname}${request.nextUrl.search}`,
        )
        return withSecurityHeaders(request, NextResponse.redirect(canonicalUrl, 302))
      }
    }

    // If root tenant domain, send to tenant page
    if (pathname === '/') {
      const res = NextResponse.rewrite(new URL(`/s/${subdomain}`, request.url))
      return withSecurityHeaders(request, attachStorefrontCookies(request, res))
    }

    // For other tenant paths, you can rewrite to /s/{tenant}{path} so tenant app reads original path
    const res = NextResponse.rewrite(
      new URL(`/s/${subdomain}${pathname}`, request.url),
    )
    return withSecurityHeaders(request, attachStorefrontCookies(request, res))
  }

  // === Custom domain resolution (e.g. www.minhaloja.com.br) ===
  if (!subdomain) {
    const host = request.headers.get('host')?.split(':')[0] || ''
    const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000').split(':')[0]

    // Only attempt resolution for non-root, non-localhost hosts
    if (host && host !== rootDomain && host !== `www.${rootDomain}` && !host.includes('localhost')) {
      const slug = await resolveCustomDomain(host, request)
      if (slug) {
        if (pathname === '/') {
          const res = NextResponse.rewrite(new URL(`/s/${slug}`, request.url))
          return withSecurityHeaders(request, attachStorefrontCookies(request, res))
        }
        const res = NextResponse.rewrite(new URL(`/s/${slug}${pathname}`, request.url))
        return withSecurityHeaders(request, attachStorefrontCookies(request, res))
      }
    }
  }

  // Default (no subdomain):
  if (pathname === '/') {
    return withSecurityHeaders(request, NextResponse.next())
  }

  // If accessing /platform without subdomain, redirect to app subdomain
  if (pathname.startsWith('/platform')) {
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
    const protocol = request.url.startsWith('https') ? 'https' : 'http'
    const redirectUrl = `${protocol}://app.${rootDomain}${pathname}`
    return withSecurityHeaders(request, NextResponse.redirect(new URL(redirectUrl)))
  }

  return withSecurityHeaders(request, NextResponse.next())
}

export const config = {
  matcher: [
    '/api/feed',
    /*
     * Match all paths except for:
     * 1. /api routes
     * 2. /_next (Next.js internals)
     * 3. all root files inside /public (e.g. /favicon.ico)
     */
    '/((?!api|_next|[\\w-]+\\.\\w+).*)',
  ],
}
