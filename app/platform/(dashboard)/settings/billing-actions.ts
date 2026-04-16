'use server'

import { db } from '@/db'
import { tenants } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import {
  createCustomer,
  createSubscription,
  getSubscription,
  updateSubscription,
  cancelSubscription,
  createPayment,
  getSubscriptionPayments,
  getOutstandingDebt,
  formatOutstandingDebtMessage,
} from '@/lib/asaas'
import { PLAN_PRICES_BRL, PLAN_LABELS } from '@/lib/plans'
import { eq, sql } from 'drizzle-orm'
import { logOperationalEvent } from '@/lib/security/audit'
import { revalidatePath } from 'next/cache'
import type { PlanTier, BillingCycle } from '@/types'

type PaidPlan = Exclude<PlanTier, 'test_drive'>
type PaidBillingCycle = Exclude<BillingCycle, 'trial'>

function getPlanPrice(planTier: PaidPlan, cycle: PaidBillingCycle): number {
  return PLAN_PRICES_BRL[planTier][cycle === 'yearly' ? 'yearly' : 'monthly']
}

function asaasCycle(cycle: PaidBillingCycle): string {
  return cycle === 'yearly' ? 'YEARLY' : 'MONTHLY'
}

export async function activateSubscription(data: {
  billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX'
  planTier: PaidPlan
  billingCycle: PaidBillingCycle
}): Promise<{ success: boolean; error?: string }> {
  try {
    const { tenant } = await getTenant()

    // CNPJ is required by Asaas
    if (!tenant.documentCnpj) {
      return {
        success: false,
        error:
          'CNPJ é obrigatório para ativar a assinatura. Atualize seus dados cadastrais.',
      }
    }

    let asaasCustomerId = tenant.asaasCustomerId

    if (asaasCustomerId) {
      const debt = await getOutstandingDebt(asaasCustomerId)
      if (debt.hasDebt) {
        return { success: false, error: formatOutstandingDebtMessage(debt) }
      }
    }

    // Create Asaas customer if needed
    if (!asaasCustomerId) {
      const customer = await createCustomer({
        name: tenant.businessName,
        cpfCnpj: tenant.documentCnpj,
        email: tenant.email ?? undefined,
        phone: tenant.phoneWhatsapp ?? undefined,
        externalReference: tenant.id,
      })
      asaasCustomerId = customer.id

      await db
        .update(tenants)
        .set({ asaasCustomerId, updatedAt: sql`now()` })
        .where(eq(tenants.id, tenant.id))
    }

    // Create subscription
    const planTier = data.planTier
    const value = getPlanPrice(planTier, data.billingCycle)
    const label = PLAN_LABELS[planTier]

    // Next due date: today + 1 day (gives time for payment)
    const nextDue = new Date()
    nextDue.setDate(nextDue.getDate() + 1)
    const nextDueDate = nextDue.toISOString().split('T')[0]

    const subscription = await createSubscription({
      customer: asaasCustomerId,
      billingType: data.billingType,
      value,
      cycle: asaasCycle(data.billingCycle),
      description: `Controle.autos — Plano ${label} (${data.billingCycle === 'yearly' ? 'anual' : 'mensal'})`,
      externalReference: `tenant:${tenant.id}|type:subscription|plan:${planTier}|cycle:${data.billingCycle}`,
      nextDueDate,
    })

    // Calculate next renewal date based on billing cycle
    const renewalDate = new Date(subscription.nextDueDate)
    if (data.billingCycle === 'yearly') {
      renewalDate.setFullYear(renewalDate.getFullYear() + 1)
    } else {
      renewalDate.setDate(renewalDate.getDate() + 30)
    }

    await db
      .update(tenants)
      .set({
        // Keep current planTier and trial fields intact until payment is confirmed.
        // Store the intended plan so handlePaymentConfirmed() can activate it.
        pendingPlanTier: planTier,
        billingCycle: data.billingCycle,
        asaasSubscriptionId: subscription.id,
        subscriptionStatus: 'pending',
        billingType: data.billingType,
        subscriptionNextDueDate: renewalDate,
        updatedAt: sql`now()`,
      })
      .where(eq(tenants.id, tenant.id))

    revalidatePath('/settings')
    return { success: true }
  } catch (error) {
    logOperationalEvent('billing_error', {
      action: 'activateSubscription',
      error: error instanceof Error ? error.message : String(error),
    })
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Erro ao ativar assinatura',
    }
  }
}

export async function cancelSubscriptionAction(): Promise<{
  success: boolean
  error?: string
}> {
  try {
    const { tenant } = await getTenant()

    if (!tenant.asaasSubscriptionId) {
      return { success: false, error: 'Nenhuma assinatura encontrada' }
    }

    // Cancel on Asaas (stops future charges)
    await cancelSubscription(tenant.asaasSubscriptionId)

    // Keep plan active until end of current billing period
    const cancelsAt = tenant.subscriptionNextDueDate ?? new Date()

    await db
      .update(tenants)
      .set({
        asaasSubscriptionId: null,
        cancelsAt,
        updatedAt: sql`now()`,
      })
      .where(eq(tenants.id, tenant.id))

    revalidatePath('/settings')
    return { success: true }
  } catch (error) {
    logOperationalEvent('billing_error', {
      action: 'cancelSubscription',
      error: error instanceof Error ? error.message : String(error),
    })
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Erro ao cancelar assinatura',
    }
  }
}

export async function reactivateSubscription(data: {
  billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX'
  planTier: PaidPlan
  billingCycle: PaidBillingCycle
}): Promise<{ success: boolean; error?: string }> {
  try {
    const { tenant } = await getTenant()

    if (!tenant.asaasCustomerId) {
      return { success: false, error: 'Cliente Asaas não encontrado' }
    }

    const debt = await getOutstandingDebt(tenant.asaasCustomerId)
    if (debt.hasDebt) {
      return { success: false, error: formatOutstandingDebtMessage(debt) }
    }

    const planTier = data.planTier
    const value = getPlanPrice(planTier, data.billingCycle)
    const label = PLAN_LABELS[planTier]

    // Use the current period end as next due date (or tomorrow if already passed)
    const now = new Date()
    let nextDue = tenant.cancelsAt ?? tenant.subscriptionNextDueDate
    if (!nextDue || nextDue <= now) {
      nextDue = new Date()
      nextDue.setDate(nextDue.getDate() + 1)
    }
    const nextDueDate = nextDue.toISOString().split('T')[0]

    const subscription = await createSubscription({
      customer: tenant.asaasCustomerId,
      billingType: data.billingType,
      value,
      cycle: asaasCycle(data.billingCycle),
      description: `Controle.autos — Plano ${label} (${data.billingCycle === 'yearly' ? 'anual' : 'mensal'})`,
      externalReference: `tenant:${tenant.id}|type:subscription|plan:${planTier}|cycle:${data.billingCycle}`,
      nextDueDate,
    })

    await db
      .update(tenants)
      .set({
        asaasSubscriptionId: subscription.id,
        // Keep current planTier until payment is confirmed.
        // Store the intended plan so handlePaymentConfirmed() can activate it.
        pendingPlanTier: planTier,
        billingCycle: data.billingCycle,
        billingType: data.billingType,
        subscriptionStatus: 'pending',
        subscriptionNextDueDate: new Date(subscription.nextDueDate),
        updatedAt: sql`now()`,
      })
      .where(eq(tenants.id, tenant.id))

    revalidatePath('/settings')
    return { success: true }
  } catch (error) {
    logOperationalEvent('billing_error', {
      action: 'reactivateSubscription',
      error: error instanceof Error ? error.message : String(error),
    })
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Erro ao reativar assinatura',
    }
  }
}

function calculateProration(
  currentPrice: number,
  newPrice: number,
  nextDueDate: Date,
): number {
  const now = new Date()
  const msPerDay = 1000 * 60 * 60 * 24
  const daysRemaining = Math.max(
    0,
    Math.ceil((nextDueDate.getTime() - now.getTime()) / msPerDay),
  )
  // Use 30-day month for simplicity
  const dailyDifference = (newPrice - currentPrice) / 30
  const prorated = Math.round(dailyDifference * daysRemaining * 100) / 100

  return Math.max(0, prorated)
}

export async function changePlanAction(data: {
  planTier: PaidPlan
}): Promise<{
  success: boolean
  error?: string
  scheduled?: boolean
  proratedValue?: number
  proratedInvoiceUrl?: string | null
}> {
  try {
    const { tenant } = await getTenant()

    if (!tenant.asaasSubscriptionId || tenant.subscriptionStatus !== 'active') {
      return { success: false, error: 'Assinatura ativa não encontrada' }
    }

    if (data.planTier === tenant.planTier) {
      return { success: false, error: 'Você já está neste plano' }
    }

    if (!tenant.asaasCustomerId) {
      return { success: false, error: 'Cliente Asaas não encontrado' }
    }

    const currentCycle = (tenant.billingCycle === 'yearly' ? 'yearly' : 'monthly') as PaidBillingCycle
    const currentPrice = getPlanPrice(tenant.planTier as PaidPlan, currentCycle)
    const newPrice = getPlanPrice(data.planTier, currentCycle)
    const isUpgrade = newPrice > currentPrice

    if (isUpgrade) {
      const debt = await getOutstandingDebt(tenant.asaasCustomerId)
      if (debt.hasDebt) {
        return { success: false, error: formatOutstandingDebtMessage(debt) }
      }

      // Upgrade: apply immediately + prorated charge + update subscription
      const nextDue = tenant.subscriptionNextDueDate ?? new Date()
      const proratedValue = calculateProration(currentPrice, newPrice, nextDue)

      // Create prorated one-time charge
      let proratedInvoiceUrl: string | null = null
      if (proratedValue >= 5) {
        // Asaas minimum charge is R$ 5
        const today = new Date().toISOString().split('T')[0]
        const payment = await createPayment({
          customer: tenant.asaasCustomerId,
          billingType: tenant.billingType ?? 'PIX',
          value: proratedValue,
          dueDate: today,
          description: `Upgrade proporcional: ${PLAN_LABELS[tenant.planTier]} → ${PLAN_LABELS[data.planTier]}`,
          externalReference: `tenant:${tenant.id}|type:proration|from:${tenant.planTier}|to:${data.planTier}`,
        })
        proratedInvoiceUrl = payment.invoiceUrl
      }

      // Update subscription value for future billing
      await updateSubscription(tenant.asaasSubscriptionId, {
        value: newPrice,
      })

      const previousPlan = tenant.planTier

      await db
        .update(tenants)
        .set({
          planTier: data.planTier,
          pendingPlanTier: null,
          // Update plate search limit for new plan
          plateSearchesLimit: data.planTier === 'turbo' ? 60 : 20,
          updatedAt: sql`now()`,
        })
        .where(eq(tenants.id, tenant.id))

      // Send plan change email (async, non-blocking)
      if (tenant.email) {
        const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
        const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
        const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN || `app.${rootDomain}`

        import('@/lib/resend/send-plan-changed').then(({ sendPlanChangedEmail }) =>
          sendPlanChangedEmail({
            to: tenant.email!,
            businessName: tenant.businessName,
            oldPlan: previousPlan,
            newPlan: data.planTier,
            dashboardUrl: `${protocol}://${appDomain}/settings`,
          }).catch(() => {}),
        )
      }

      revalidatePath('/settings')
      return { success: true, proratedValue, proratedInvoiceUrl }
    } else {
      // Downgrade: schedule for next billing cycle
      // Update subscription value for next billing (lower price)
      await updateSubscription(tenant.asaasSubscriptionId, {
        value: newPrice,
      })

      await db
        .update(tenants)
        .set({
          pendingPlanTier: data.planTier,
          updatedAt: sql`now()`,
        })
        .where(eq(tenants.id, tenant.id))

      revalidatePath('/settings')
      return { success: true, scheduled: true }
    }
  } catch (error) {
    logOperationalEvent('billing_error', {
      action: 'changePlan',
      targetPlan: data.planTier,
      error: error instanceof Error ? error.message : String(error),
    })
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Erro ao alterar plano',
    }
  }
}

export async function getSubscriptionInfo() {
  const { tenant } = await getTenant()

  if (!tenant.asaasSubscriptionId) return null

  try {
    const sub = await getSubscription(tenant.asaasSubscriptionId)
    return {
      id: sub.id,
      status: sub.status,
      value: sub.value,
      cycle: sub.cycle,
      billingType: sub.billingType,
      nextDueDate: sub.nextDueDate,
    }
  } catch {
    return null
  }
}

export async function getSubscriptionStatus(): Promise<string> {
  const { tenant } = await getTenant()
  return tenant.subscriptionStatus
}

export async function getPaymentLink(): Promise<string | null> {
  const { tenant } = await getTenant()

  if (!tenant.asaasSubscriptionId) return null

  try {
    const { data: payments } = await getSubscriptionPayments(
      tenant.asaasSubscriptionId,
    )
    // Find the most recent pending payment
    const pending = payments.find((p) => p.status === 'PENDING')
    return pending?.invoiceUrl ?? payments[0]?.invoiceUrl ?? null
  } catch {
    return null
  }
}
