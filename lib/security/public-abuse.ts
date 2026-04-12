import { createHash } from 'crypto'
import { and, eq, gte, sql } from 'drizzle-orm'
import { cookies, headers } from 'next/headers'
import { db } from '@/db'
import { analyticsEvents, leads } from '@/db/schema'
import type { AnalyticsEventType } from '@/types/analytics'

type PublicActionName = 'lead_submit' | 'whatsapp_click' | 'phone_click'

type RateLimitRule = {
  windowMs: number
  maxHits: number
}

type RateLimitResult = {
  allowed: boolean
  retryAfterSeconds: number
}

type LeadAutomationSignals = {
  honeypot?: string
  startedAt?: number
}

type PublicClientContext = {
  sessionId: string
  fingerprintHash: string
}

const RATE_LIMIT_RULES: Record<PublicActionName, RateLimitRule> = {
  lead_submit: { windowMs: 10 * 60 * 1000, maxHits: 3 },
  whatsapp_click: { windowMs: 60 * 1000, maxHits: 8 },
  phone_click: { windowMs: 60 * 1000, maxHits: 8 },
}

const ANALYTICS_EVENT_BY_ACTION: Record<
  Exclude<PublicActionName, 'lead_submit'>,
  AnalyticsEventType
> = {
  whatsapp_click: 'whatsapp_click',
  phone_click: 'phone_click',
}

const MIN_FORM_FILL_MS = 1500

function getClientIp(forwardedFor: string | null): string | null {
  if (!forwardedFor) return null
  return forwardedFor.split(',')[0]?.trim().slice(0, 128) || null
}

function hashValue(input: string): string {
  return createHash('sha256').update(input).digest('hex')
}

export async function getPublicClientContext(): Promise<PublicClientContext> {
  const cookieStore = await cookies()
  const headerStore = await headers()

  const sessionId = cookieStore.get('_ca_sid')?.value ?? 'no-session'
  const ip =
    getClientIp(headerStore.get('x-forwarded-for')) ??
    headerStore.get('x-real-ip') ??
    'no-ip'
  const userAgent = (headerStore.get('user-agent') ?? 'no-ua').slice(0, 160)

  return {
    sessionId,
    fingerprintHash: hashValue(`${sessionId}:${ip}:${userAgent}`),
  }
}

async function countRecentLeadSubmissions(
  tenantId: string,
  context: PublicClientContext,
  windowStart: Date,
): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leads)
    .where(
      and(
        eq(leads.tenantId, tenantId),
        eq(leads.source, 'form'),
        gte(leads.createdAt, windowStart),
        sql`(
          ${leads.metadata}->>'sessionId' = ${context.sessionId}
          or ${leads.metadata}->>'fingerprintHash' = ${context.fingerprintHash}
        )`,
      ),
    )

  return rows[0]?.count ?? 0
}

async function countRecentTrackedEvents(
  tenantId: string,
  eventType: AnalyticsEventType,
  context: PublicClientContext,
  windowStart: Date,
): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(analyticsEvents)
    .where(
      and(
        eq(analyticsEvents.tenantId, tenantId),
        eq(analyticsEvents.eventType, eventType),
        eq(analyticsEvents.sessionId, context.sessionId),
        gte(analyticsEvents.createdAt, windowStart),
      ),
    )

  return rows[0]?.count ?? 0
}

export async function enforcePublicActionRateLimit(
  action: PublicActionName,
  tenantId: string,
  context: PublicClientContext,
): Promise<RateLimitResult> {
  const rule = RATE_LIMIT_RULES[action]
  const windowStart = new Date(Date.now() - rule.windowMs)

  const recentCount =
    action === 'lead_submit'
      ? await countRecentLeadSubmissions(tenantId, context, windowStart)
      : await countRecentTrackedEvents(
          tenantId,
          ANALYTICS_EVENT_BY_ACTION[action],
          context,
          windowStart,
        )

  if (recentCount >= rule.maxHits) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(rule.windowMs / 1000),
    }
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
  }
}

export function isLikelyAutomatedLeadSubmission({
  honeypot,
  startedAt,
}: LeadAutomationSignals): boolean {
  if (honeypot?.trim()) {
    return true
  }

  if (!startedAt || !Number.isFinite(startedAt)) {
    return true
  }

  return Date.now() - startedAt < MIN_FORM_FILL_MS
}
