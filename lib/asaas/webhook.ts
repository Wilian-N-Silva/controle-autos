import { db } from '@/db'
import { billingEvents, tenants, creditLedger } from '@/db/schema'
import { renewMonthlyCredits } from '@/lib/credits/renewal'
import { createNotification } from '@/lib/notifications'
import { trackFunnelEvent } from '@/lib/analytics/funnel'
import { eq, sql } from 'drizzle-orm'
import { logOperationalEvent } from '@/lib/security/audit'
import { isValidInternalToken } from '@/lib/security/internal-token'
import type { AsaasWebhookPayload } from '@/types'

export function verifyWebhookToken(token: string | null): boolean {
  return isValidInternalToken(process.env.ASAAS_WEBHOOK_TOKEN, token)
}

export async function isEventProcessed(eventId: string): Promise<boolean> {
  const existing = await db.query.billingEvents.findFirst({
    where: eq(billingEvents.eventId, eventId),
    columns: { processedAt: true },
  })
  return existing?.processedAt != null
}

export async function persistEvent(
  payload: AsaasWebhookPayload,
  tenantId: string | null,
) {
  const [event] = await db
    .insert(billingEvents)
    .values({
      tenantId,
      eventId: payload.id,
      eventType: payload.event,
      asaasPaymentId: payload.payment?.id,
      asaasSubscriptionId: payload.payment?.subscription,
      payload,
    })
    .onConflictDoNothing({ target: billingEvents.eventId })
    .returning({ id: billingEvents.id })

  return event
}

export async function markEventProcessed(eventId: string) {
  await db
    .update(billingEvents)
    .set({ processedAt: sql`now()` })
    .where(eq(billingEvents.eventId, eventId))
}

function parseExternalReference(ref: string | null | undefined) {
  if (!ref) return {}
  const parts = ref.split('|')
  const parsed: Record<string, string> = {}
  for (const part of parts) {
    const [key, value] = part.split(':')
    if (key && value) parsed[key] = value
  }
  return parsed
}

async function findTenantByPayment(payment: {
  customer: string
  externalReference: string | null
}) {
  // Try by Asaas customer ID first
  const byCustomer = await db.query.tenants.findFirst({
    where: eq(tenants.asaasCustomerId, payment.customer),
  })
  if (byCustomer) return byCustomer

  // Fallback: extract tenant ID from externalReference
  const ref = parseExternalReference(payment.externalReference)
  if (ref.tenant) {
    return db.query.tenants.findFirst({
      where: eq(tenants.id, ref.tenant),
    })
  }

  return null
}

export async function handlePaymentConfirmed(payload: AsaasWebhookPayload) {
  const payment = payload.payment
  if (!payment) return

  const tenant = await findTenantByPayment(payment)
  if (!tenant) {
    logOperationalEvent('webhook_tenant_not_found', {
      asaasCustomerId: payment.customer,
      externalReference: payment.externalReference,
      eventId: payload.id,
    })
    return
  }

  const ref = parseExternalReference(payment.externalReference)
  const statusBefore = tenant.subscriptionStatus

  if (ref.type === 'topup') {
    // Top-up credit purchase
    const creditAmount = parseInt(ref.credits ?? '0', 10)
    if (creditAmount > 0) {
      const newTopup = tenant.aiTopupCredits + creditAmount
      const balanceAfter = tenant.aiMonthlyCredits + newTopup

      await db.transaction(async (tx) => {
        await tx
          .update(tenants)
          .set({
            aiTopupCredits: newTopup,
            lastPaymentConfirmedAt: sql`now()`,
            updatedAt: sql`now()`,
          })
          .where(eq(tenants.id, tenant.id))

        await tx.insert(creditLedger).values({
          tenantId: tenant.id,
          operationType: 'topup_purchase',
          amount: creditAmount,
          balanceAfter,
          description: `Recarga de ${creditAmount} créditos`,
        })
      })
    }
  } else {
    // Subscription payment — activate + renew credits
    // Apply pending plan change (upgrade, downgrade, or first activation from trial)
    const activePlanTier = tenant.pendingPlanTier ?? tenant.planTier

    // Calculate next billing date based on billing cycle
    const nextDueDate = new Date(payment.dueDate)
    const daysToAdd = tenant.billingCycle === 'yearly' ? 365 : 30
    nextDueDate.setDate(nextDueDate.getDate() + daysToAdd)

    await db
      .update(tenants)
      .set({
        subscriptionStatus: 'active',
        planTier: activePlanTier,
        pendingPlanTier: null,
        subscriptionNextDueDate: nextDueDate,
        lastPaymentConfirmedAt: sql`now()`,
        // Clear trial fields now that payment is confirmed
        trialEndsAt: null,
        trialGracePeriodEndsAt: null,
        dataRetentionDeadline: null,
        // Reset plate search quota on payment
        plateSearchesUsed: 0,
        plateSearchesLimit: activePlanTier === 'turbo' ? 60 : 20,
        plateSearchCycleStart: sql`now()`,
        updatedAt: sql`now()`,
      })
      .where(eq(tenants.id, tenant.id))

    await renewMonthlyCredits(tenant.id, activePlanTier)

    // Only fire funnel events on actual state transitions, not recurring payments
    if (statusBefore !== 'active') {
      trackFunnelEvent('subscription_activated', {
        tenantId: tenant.id,
        planTier: activePlanTier,
        billingCycle: tenant.billingCycle,
        statusBefore,
      })

      if (statusBefore === 'trialing' || statusBefore === 'pending') {
        trackFunnelEvent('trial_converted', {
          tenantId: tenant.id,
          planTier: activePlanTier,
          billingCycle: tenant.billingCycle,
        })
      }
    }
  }

  // Update billing event with status transition
  await db
    .update(billingEvents)
    .set({
      tenantId: tenant.id,
      statusBefore,
      statusAfter:
        ref.type === 'topup' ? tenant.subscriptionStatus : 'active',
    })
    .where(eq(billingEvents.eventId, payload.id))

  // Create in-app notification
  await createNotification({
    tenantId: tenant.id,
    type: 'payment_confirmed',
    title: ref.type === 'topup'
      ? `Recarga de ${ref.credits ?? '0'} créditos confirmada`
      : 'Pagamento confirmado — assinatura ativa',
    body: `R$ ${(payment.value ?? 0).toFixed(2)}`,
    href: '/settings',
  })

  // Send payment confirmation email (async, non-blocking)
  const recipientEmail = tenant.email
  if (recipientEmail && ref.type !== 'topup') {
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
    const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
    const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN || `app.${rootDomain}`

    import('@/lib/resend/send-payment-confirmed').then(({ sendPaymentConfirmedEmail }) =>
      sendPaymentConfirmedEmail({
        to: recipientEmail,
        businessName: tenant.businessName,
        amount: (payment.value ?? 0).toFixed(2),
        dueDate: payment.dueDate,
        dashboardUrl: `${protocol}://${appDomain}/settings`,
      }).catch(() => {}),
    )

    // If plan changed (pending downgrade applied), send plan change email
    if (tenant.pendingPlanTier && tenant.pendingPlanTier !== tenant.planTier) {
      import('@/lib/resend/send-plan-changed').then(({ sendPlanChangedEmail }) =>
        sendPlanChangedEmail({
          to: recipientEmail,
          businessName: tenant.businessName,
          oldPlan: tenant.planTier,
          newPlan: tenant.pendingPlanTier!,
          dashboardUrl: `${protocol}://${appDomain}/settings`,
        }).catch(() => {}),
      )
    }
  }
}

export async function handlePaymentOverdue(payload: AsaasWebhookPayload) {
  const payment = payload.payment
  if (!payment) return

  const tenant = await findTenantByPayment(payment)
  if (!tenant) return

  const statusBefore = tenant.subscriptionStatus

  await db
    .update(tenants)
    .set({
      subscriptionStatus: 'past_due',
      updatedAt: sql`now()`,
    })
    .where(eq(tenants.id, tenant.id))

  await db
    .update(billingEvents)
    .set({ tenantId: tenant.id, statusBefore, statusAfter: 'past_due' })
    .where(eq(billingEvents.eventId, payload.id))
}

export async function handleSubscriptionDeleted(
  payload: AsaasWebhookPayload,
) {
  const payment = payload.payment
  if (!payment) return

  const tenant = await findTenantByPayment(payment)
  if (!tenant) return

  const statusBefore = tenant.subscriptionStatus

  await db
    .update(tenants)
    .set({
      subscriptionStatus: 'canceled',
      asaasSubscriptionId: null,
      billingType: null,
      subscriptionNextDueDate: null,
      updatedAt: sql`now()`,
    })
    .where(eq(tenants.id, tenant.id))

  await db
    .update(billingEvents)
    .set({ tenantId: tenant.id, statusBefore, statusAfter: 'canceled' })
    .where(eq(billingEvents.eventId, payload.id))
}
