import type { NextRequest } from 'next/server'
import { cookies, headers } from 'next/headers'

type SecurityEventName =
  | 'public_action_blocked'
  | 'domain_resolve_invalid_token'
  | 'domain_resolve_missing_internal_secret'
  | 'admin_2fa_required'

type OperationalEventName =
  | 'webhook_error'
  | 'webhook_tenant_not_found'
  | 'cron_error'
  | 'cron_completed'
  | 'billing_error'
  | 'email_error'
  | 'upload_error'
  | 'domain_error'

type EventDetails = Record<string, unknown>

function getClientIp(forwardedFor: string | null): string | null {
  if (!forwardedFor) return null
  return forwardedFor.split(',')[0]?.trim().slice(0, 128) || null
}

async function getServerContext() {
  try {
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
  } catch {
    // Called outside of request context (e.g. webhook handler)
    return {}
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
  details: EventDetails,
  request?: NextRequest,
) {
  const context = request ? getRequestContext(request) : await getServerContext()

  console.warn(
    JSON.stringify({
      _type: 'security',
      event,
      timestamp: new Date().toISOString(),
      ...context,
      ...details,
    }),
  )
}

/**
 * Log operational events for production observability.
 * Structured JSON for Vercel Logs / log drains.
 */
export function logOperationalEvent(
  event: OperationalEventName,
  details: EventDetails,
) {
  const level = event.endsWith('_error') ? 'error' : 'info'
  const entry = JSON.stringify({
    _type: 'ops',
    event,
    level,
    timestamp: new Date().toISOString(),
    ...details,
  })

  if (level === 'error') {
    console.error(entry)
  } else {
    console.info(entry)
  }
}
