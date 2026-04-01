import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from './lib/supabase/proxy'
import { nanoid } from 'nanoid'

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
const COOKIE_MAX_AGE = 30 * 24 * 60 * 60 // 30 days

function detectDeviceType(ua: string): 'mobile' | 'tablet' | 'desktop' {
  if (/Mobile|Android.*Mobile|iPhone|iPod/.test(ua)) return 'mobile'
  if (/iPad|Android(?!.*Mobile)|Tablet/.test(ua)) return 'tablet'
  return 'desktop'
}

function attachStorefrontCookies(request: NextRequest, response: NextResponse) {
  const cookieOpts = { httpOnly: true, sameSite: 'lax' as const, maxAge: COOKIE_MAX_AGE, path: '/' }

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
    process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'.split(':')[0]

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

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const subdomain = extractSubdomain(request)

  // Allow internals and static directly
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/uploads')
  ) {
    return NextResponse.next()
  }

  // === Special handling for the admin subdomain "app" ===
  if (subdomain === 'app') {
    const { data, cookies } = await updateSession(request)

    // DEBUG: log request host/url/subdomain/pathname and session
    try {
      console.log('middleware debug:', {
        host: request.headers.get('host'),
        url: request.url,
        pathname,
        subdomain,
        user: data?.user ?? null,
        cookiesCount: cookies?.length ?? 0,
      })
    } catch (e) {
      // ignore logging failures in edge runtime
    }

    // small helper to attach cookies to a NextResponse (and log what we attach)
    function attachCookies(res: ReturnType<(typeof NextResponse)['next']>) {
      if (cookies && cookies.length > 0) {
        try {
          console.log(
            'attaching cookies to response:',
            cookies.map((c) => c.name),
          )
        } catch {}
        cookies.forEach(({ name, value, options }) =>
          res.cookies.set(name, value, options),
        )
      }
      return res
    }

    // Auth pages: /login, /signup, /onboarding
    // Authenticated users on /login or /signup → redirect to dashboard
    // Unauthenticated users → rewrite to platform page
    if (pathname === '/login' || pathname === '/signup') {
      if (data?.user) {
        const redirectRes = NextResponse.redirect(new URL('/', request.url))
        return attachCookies(redirectRes)
      }

      return attachCookies(
        NextResponse.rewrite(new URL(`/platform${pathname}`, request.url)),
      )
    }

    // Onboarding: must be authenticated, rewrite to platform page
    if (pathname === '/onboarding') {
      if (!data?.user) {
        const redirectRes = NextResponse.redirect(
          new URL('/login', request.url),
        )
        return attachCookies(redirectRes)
      }

      return attachCookies(
        NextResponse.rewrite(new URL('/platform/onboarding', request.url)),
      )
    }

    // If root of app.*, send to platform dashboard page
    if (pathname === '/') {
      // rewrite to the platform root (app/platform's dashboard)

      if (!data?.user) {
        const redirectRes = NextResponse.redirect(
          new URL('/login', request.url),
        )
        return attachCookies(redirectRes)
      }

      return attachCookies(
        NextResponse.rewrite(new URL('/platform', request.url)),
      )
    }

    // If the incoming URL is not already targeting /platform, rewrite all to /platform{path}
    // so the UI files live in app/platform but URL stays as app.domain.tld/...
    if (!pathname.startsWith('/platform')) {
      if (!data?.user) {
        const redirectRes = NextResponse.redirect(
          new URL('/login', request.url),
        )
        return attachCookies(redirectRes)
      }

      return attachCookies(
        NextResponse.rewrite(new URL(`/platform${pathname}`, request.url)),
      )
    }

    // Authenticated (or on login) -> continue (URL already rewritten above when needed)
    if (!data?.user) {
      const redirectRes = NextResponse.redirect(new URL('/login', request.url))
      return attachCookies(redirectRes)
    }

    return attachCookies(
      NextResponse.rewrite(new URL(`/platform${pathname}`, request.url)),
    )
  }

  // === Tenant handling (e.g. lojadojoao.localhost) ===
  if (subdomain) {
    // Block access to admin page from tenant subdomains (if needed)
    if (pathname.startsWith('/admin')) {
      return NextResponse.redirect(new URL('/', request.url))
    }

    // If root tenant domain, send to tenant page
    if (pathname === '/') {
      const res = NextResponse.rewrite(new URL(`/s/${subdomain}`, request.url))
      return attachStorefrontCookies(request, res)
    }

    // For other tenant paths, you can rewrite to /s/{tenant}{path} so tenant app reads original path
    // Example: lojadojoao.localhost:3000/products -> /s/lojadojoao/products
    const res = NextResponse.rewrite(
      new URL(`/s/${subdomain}${pathname}`, request.url),
    )
    return attachStorefrontCookies(request, res)
  }

  // Default (no subdomain):
  // - If root path, let Next.js serve the marketing home
  // - Block direct access to /marketing so marketing content is only served at /
  // - Otherwise, allow normal routing so URLs like /foo return 404 unless defined

  if (pathname === '/') {
    return NextResponse.next()
    // NextResponse.rewrite(new URL('/marketing', request.url))
  }

  // If accessing /platform without subdomain, redirect to app subdomain
  if (pathname.startsWith('/platform')) {
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
    const protocol = request.url.startsWith('https') ? 'https' : 'http'
    const redirectUrl = `${protocol}://app.${rootDomain}${pathname}`
    return NextResponse.redirect(new URL(redirectUrl))
  }
}

export const config = {
  matcher: [
    /*
     * Match all paths except for:
     * 1. /api routes
     * 2. /_next (Next.js internals)
     * 3. all root files inside /public (e.g. /favicon.ico)
     */
    '/((?!api|_next|[\\w-]+\\.\\w+).*)',
  ],
}
