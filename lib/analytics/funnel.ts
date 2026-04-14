/**
 * Server-side funnel event tracking for acquisition and activation metrics.
 *
 * Events are emitted as structured JSON logs. In production these flow to
 * Vercel Logs (or any connected log drain) and can be queried/aggregated
 * without a dedicated DB table.
 *
 * Events tracked:
 * - signup_completed     — user created account
 * - onboarding_completed — user finished onboarding wizard
 * - first_vehicle_registered — tenant registered their first vehicle
 * - subscription_activated  — payment confirmed, plan active (first transition only)
 * - trial_converted         — tenant moved from trial to paid plan
 */

type FunnelEvent =
  | 'signup_completed'
  | 'onboarding_completed'
  | 'first_vehicle_registered'
  | 'subscription_activated'
  | 'trial_converted'

type FunnelContext = {
  userId?: string
  tenantId?: string
  tenantSlug?: string
  planTier?: string
  [key: string]: unknown
}

export function trackFunnelEvent(event: FunnelEvent, context: FunnelContext) {
  console.info(
    JSON.stringify({
      _type: 'funnel',
      event,
      timestamp: new Date().toISOString(),
      ...context,
    }),
  )
}
