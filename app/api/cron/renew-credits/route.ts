import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { tenants } from '@/db/schema'
import { renewMonthlyCredits } from '@/lib/credits'
import { logOperationalEvent } from '@/lib/security/audit'
import { isValidBearerToken } from '@/lib/security/bearer-token'
import { and, eq, or, lt, isNull, inArray, sql } from 'drizzle-orm'
import type { PlanTier } from '@/types'

/**
 * Cron job: renew monthly AI credits and reset plate search quotas.
 * Should run daily. Picks up tenants whose last renewal was >30 days ago.
 *
 * Secured via CRON_SECRET header (Vercel Cron compatible).
 * Usage: GET /api/cron/renew-credits with Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request: NextRequest) {
  if (
    !isValidBearerToken(
      request.headers.get('authorization'),
      process.env.CRON_SECRET,
    )
  ) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  // Find tenants eligible for renewal:
  // - Active or trialing subscription
  // - On a paid plan (start or turbo)
  // - Last renewal was >30 days ago OR never renewed
  const eligible = await db
    .select({
      id: tenants.id,
      planTier: tenants.planTier,
    })
    .from(tenants)
    .where(
      and(
        inArray(tenants.subscriptionStatus, ['active', 'trialing']),
        inArray(tenants.planTier, ['start', 'turbo']),
        or(
          isNull(tenants.lastCreditRenewal),
          lt(tenants.lastCreditRenewal, thirtyDaysAgo),
        ),
      ),
    )

  let renewed = 0
  const errors: string[] = []

  for (const tenant of eligible) {
    try {
      await renewMonthlyCredits(tenant.id, tenant.planTier as PlanTier)

      // Reset plate search quota for the new cycle
      await db
        .update(tenants)
        .set({
          plateSearchesUsed: 0,
          plateSearchCycleStart: sql`now()`,
        })
        .where(eq(tenants.id, tenant.id))

      renewed++
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown'
      errors.push(`${tenant.id}: ${msg}`)
      logOperationalEvent('cron_error', {
        job: 'renew-credits',
        tenantId: tenant.id,
        error: msg,
      })
    }
  }

  logOperationalEvent('cron_completed', {
    job: 'renew-credits',
    eligible: eligible.length,
    renewed,
    errors: errors.length,
  })

  return NextResponse.json({
    eligible: eligible.length,
    renewed,
    errors: errors.length > 0 ? errors : undefined,
  })
}
