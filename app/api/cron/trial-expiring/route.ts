import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { tenants } from '@/db/schema'
import { user } from '@/db/schema/auth-schema'
import { sendTrialExpiringEmail } from '@/lib/resend/send-trial-expiring'
import { logOperationalEvent } from '@/lib/security/audit'
import { isValidBearerToken } from '@/lib/security/bearer-token'
import { and, eq, between } from 'drizzle-orm'

/**
 * Cron job: send trial-expiring emails to tenants whose trial ends in 2 days.
 * Should run daily. Picks up tenants with trialEndsAt between now+1d and now+3d.
 *
 * Secured via CRON_SECRET header (Vercel Cron compatible).
 * Usage: GET /api/cron/trial-expiring with Authorization: Bearer <CRON_SECRET>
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

  const now = new Date()
  const oneDayFromNow = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000)
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)

  // Find trialing tenants whose trial ends in 1-3 days (targets ~2 days out)
  const eligible = await db
    .select({
      id: tenants.id,
      businessName: tenants.businessName,
      slug: tenants.slug,
      email: tenants.email,
      trialEndsAt: tenants.trialEndsAt,
      ownerEmail: user.email,
      ownerId: tenants.ownerId,
    })
    .from(tenants)
    .innerJoin(user, eq(tenants.ownerId, user.id))
    .where(
      and(
        eq(tenants.subscriptionStatus, 'trialing'),
        between(tenants.trialEndsAt, oneDayFromNow, threeDaysFromNow),
      ),
    )

  let sent = 0
  const errors: string[] = []

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN || `app.${rootDomain}`

  for (const tenant of eligible) {
    const recipientEmail = tenant.email || tenant.ownerEmail
    if (!recipientEmail) continue

    const daysLeft = Math.max(
      1,
      Math.ceil(
        (new Date(tenant.trialEndsAt!).getTime() - now.getTime()) /
          (24 * 60 * 60 * 1000),
      ),
    )

    try {
      await sendTrialExpiringEmail({
        to: recipientEmail,
        businessName: tenant.businessName,
        daysLeft,
        billingUrl: `${protocol}://${appDomain}/settings?tab=assinatura`,
      })
      sent++
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown'
      errors.push(`${tenant.id}: ${msg}`)
      logOperationalEvent('email_error', {
        template: 'trial_expiring',
        tenantId: tenant.id,
        error: msg,
      })
    }
  }

  logOperationalEvent('cron_completed', {
    job: 'trial-expiring',
    eligible: eligible.length,
    sent,
    errors: errors.length,
  })

  return NextResponse.json({
    eligible: eligible.length,
    sent,
    errors: errors.length > 0 ? errors : undefined,
  })
}
