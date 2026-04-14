import type { NextRequest } from 'next/server'
import { cookies, headers } from 'next/headers'

type SecurityEventName =
  | 'public_action_blocked'
  | 'domain_resolve_invalid_token'
  | 'domain_resolve_missing_internal_secret'
  | 'admin_2fa_required'

type SecurityEventDetails = Record<string, unknown>

function getClientIp(forwardedFor: string | null): string | null {
  if (!forwardedFor) return null
  return forwardedFor.split(',')[0]?.trim().slice(0, 128) || null
}

async function getServerContext() {
  const headerStore = await headers()
  const cookieStore = await cookies()

  return {
    host: headerStore.get('host'),
    ip:
      getClientIp(headerStore.get('x-forwarded-for')) ??
      headerStore.get('x-real-ip'),
    userAgent: headerStore.get('user-agent'),
    sessionId: cookieStore.get('_ca_sid')?.value ?? null,
  }
}

function getRequestContext(request: NextRequest) {
  return {
    host: request.headers.get('host'),
    ip:
      getClientIp(request.headers.get('x-forwarded-for')) ??
      request.headers.get('x-real-ip'),
    userAgent: request.headers.get('user-agent'),
    sessionId: request.cookies.get('_ca_sid')?.value ?? null,
  }
}

export async function logSecurityEvent(
  event: SecurityEventName,
  details: SecurityEventDetails,
  request?: NextRequest,
) {
  const context = request ? getRequestContext(request) : await getServerContext()

  console.warn(
    '[security]',
    JSON.stringify({
      event,
      timestamp: new Date().toISOString(),
      ...context,
      ...details,
    }),
  )
}
