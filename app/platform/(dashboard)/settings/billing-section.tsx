'use client'

import { useState, useEffect } from 'react'
import {
  activateSubscription,
  cancelSubscriptionAction,
  reactivateSubscription,
  changePlanAction,
  getSubscriptionStatus,
} from './billing-actions'
import Button from '@/app/components/button'
import { CreditCardIcon, AlertTriangleIcon, ExternalLinkIcon } from 'lucide-react'
import type { Tenant, PlanTier } from '@/types'

const PLAN_LABELS: Record<string, string> = {
  lite: 'Lite',
  elite: 'Elite',
  pro: 'Pro',
}

const PLAN_PRICES: Record<string, string> = {
  lite: 'R$ 97',
  elite: 'R$ 247',
  pro: 'R$ 347',
}

const PLAN_PRICES_NUM: Record<string, number> = {
  lite: 97,
  elite: 247,
  pro: 347,
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  trialing: { label: 'Período de teste', color: 'bg-blue-500/20 text-blue-400' },
  pending: { label: 'Aguardando pagamento', color: 'bg-yellow-500/20 text-yellow-400' },
  active: { label: 'Ativa', color: 'bg-green-500/20 text-green-400' },
  past_due: { label: 'Pagamento atrasado', color: 'bg-red-500/20 text-red-400' },
  canceled: { label: 'Cancelada', color: 'bg-white/10 text-white/50' },
}

const BILLING_TYPE_LABELS: Record<string, string> = {
  PIX: 'Pix',
  BOLETO: 'Boleto',
  CREDIT_CARD: 'Cartão de crédito',
}

type BillingType = 'PIX' | 'BOLETO' | 'CREDIT_CARD'

export default function BillingSection({
  tenant,
  paymentLink,
}: {
  tenant: Tenant
  paymentLink: string | null
}) {
  const [billingType, setBillingType] = useState<BillingType>('PIX')
  const [activating, setActivating] = useState(false)
  const [canceling, setCanceling] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const [changingPlan, setChangingPlan] = useState(false)
  const [showPlanChange, setShowPlanChange] = useState(false)
  const [reactivating, setReactivating] = useState(false)
  const [showReactivate, setShowReactivate] = useState(false)
  const [proratedInvoiceUrl, setProratedInvoiceUrl] = useState<string | null>(null)

  const [selectedPlan, setSelectedPlan] = useState<PlanTier>(tenant.planTier)

  const status = STATUS_LABELS[tenant.subscriptionStatus] ?? STATUS_LABELS.trialing
  const isCanceling = !!tenant.cancelsAt
  const hasActiveSubscription =
    (!!tenant.asaasSubscriptionId || isCanceling) &&
    tenant.subscriptionStatus !== 'canceled'
  const canActivate =
    !isCanceling &&
    (tenant.subscriptionStatus === 'trialing' ||
      tenant.subscriptionStatus === 'canceled')

  // Poll for payment confirmation while pending
  useEffect(() => {
    if (tenant.subscriptionStatus !== 'pending') return

    const interval = setInterval(async () => {
      const current = await getSubscriptionStatus()
      if (current !== 'pending') {
        window.location.reload()
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [tenant.subscriptionStatus])

  async function handleActivate() {
    setActivating(true)
    setError(null)
    setSuccess(null)

    const result = await activateSubscription({ billingType, planTier: selectedPlan })

    if (result.success) {
      setSuccess('Assinatura criada. O acesso será ativado após a confirmação do pagamento.')
      window.location.reload()
    } else {
      setError(result.error ?? 'Erro ao ativar')
    }

    setActivating(false)
  }

  async function handleChangePlan() {
    setChangingPlan(true)
    setError(null)
    setSuccess(null)

    const result = await changePlanAction({ planTier: selectedPlan })

    if (result.success) {
      setShowPlanChange(false)
      if (result.scheduled) {
        setSuccess(
          `Downgrade para ${PLAN_LABELS[selectedPlan]} agendado para o próximo ciclo de cobrança.`,
        )
      } else {
        const proMsg =
          result.proratedValue && result.proratedValue >= 5
            ? ` Cobrança proporcional de R$ ${result.proratedValue.toFixed(2)} gerada.`
            : ''
        setSuccess(`Plano alterado para ${PLAN_LABELS[selectedPlan]}.${proMsg}`)
        if (result.proratedInvoiceUrl) {
          setProratedInvoiceUrl(result.proratedInvoiceUrl)
        }
      }
      if (!result.proratedInvoiceUrl) window.location.reload()
    } else {
      setError(result.error ?? 'Erro ao alterar plano')
    }

    setChangingPlan(false)
  }

  async function handleReactivate() {
    setReactivating(true)
    setError(null)
    setSuccess(null)

    const result = await reactivateSubscription({
      billingType,
      planTier: selectedPlan,
    })

    if (result.success) {
      setShowReactivate(false)
      window.location.reload()
    } else {
      setError(result.error ?? 'Erro ao reativar')
    }

    setReactivating(false)
  }

  async function handleCancel() {
    setCanceling(true)
    setError(null)

    const result = await cancelSubscriptionAction()

    if (result.success) {
      setShowCancelConfirm(false)
      window.location.reload()
    } else {
      setError(result.error ?? 'Erro ao cancelar')
    }

    setCanceling(false)
  }

  return (
    <section className="flex flex-col gap-4 bg-white/5 rounded-xl p-6">
      <div>
        <h2 className="text-lg font-semibold">Assinatura</h2>
        <p className="text-sm text-white/50 mt-1">
          Gerencie seu plano e forma de pagamento.
        </p>
      </div>

      {/* Current plan info */}
      <div className="flex items-center gap-3">
        <CreditCardIcon className="w-5 h-5 text-white/50" />
        <div className="flex items-center gap-2">
          <span className="font-medium">
            Plano {PLAN_LABELS[tenant.planTier]}
          </span>
          <span className="text-white/50">
            {PLAN_PRICES[tenant.planTier]}/mês
          </span>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full ${status.color}`}>
          {status.label}
        </span>
      </div>

      {/* Pending payment info */}
      {tenant.subscriptionStatus === 'pending' && (
        <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
          <AlertTriangleIcon className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="text-yellow-400 font-medium">Aguardando confirmação de pagamento</p>
            <p className="text-white/60 mt-1">
              O acesso será ativado automaticamente após a confirmação do pagamento.
            </p>
            {paymentLink && (
              <a
                href={paymentLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-2 text-sm font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
              >
                Pagar agora
                <ExternalLinkIcon className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Past due warning */}
      {tenant.subscriptionStatus === 'past_due' && (
        <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
          <AlertTriangleIcon className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="text-red-400 font-medium">Pagamento atrasado</p>
            <p className="text-white/60 mt-1">
              Regularize o pagamento para manter o acesso completo à plataforma.
            </p>
          </div>
        </div>
      )}

      {/* Active subscription details */}
      {hasActiveSubscription && (
        <div className="flex flex-col gap-2 text-sm text-white/60">
          {tenant.billingType && (
            <p>
              Forma de pagamento:{' '}
              <span className="text-white/80">
                {BILLING_TYPE_LABELS[tenant.billingType] ?? tenant.billingType}
              </span>
            </p>
          )}
          {tenant.subscriptionNextDueDate && (
            <p>
              Próximo vencimento:{' '}
              <span className="text-white/80">
                {new Date(tenant.subscriptionNextDueDate).toLocaleDateString(
                  'pt-BR',
                )}
              </span>
            </p>
          )}
        </div>
      )}

      {/* Activation form */}
      {canActivate && (
        <div className="flex flex-col gap-4 mt-2">
          {/* Plan selector */}
          <div className="flex flex-col gap-2">
            <p className="text-sm text-white/60">Escolha seu plano:</p>
            <div className="flex gap-2">
              {(['lite', 'elite', 'pro'] as PlanTier[]).map((tier) => (
                <button
                  key={tier}
                  onClick={() => setSelectedPlan(tier)}
                  className={`flex flex-col items-center px-5 py-3 rounded-lg text-sm transition-colors ${
                    selectedPlan === tier
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  <span className="font-medium">{PLAN_LABELS[tier]}</span>
                  <span className={`text-xs mt-0.5 ${selectedPlan === tier ? 'text-white/70' : 'text-white/40'}`}>
                    {PLAN_PRICES[tier]}/mês
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Billing type selector */}
          <div className="flex flex-col gap-2">
            <p className="text-sm text-white/60">Forma de pagamento:</p>
            <div className="flex gap-2">
              {(['PIX', 'BOLETO', 'CREDIT_CARD'] as BillingType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setBillingType(type)}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    billingType === type
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  {BILLING_TYPE_LABELS[type]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleActivate}
              loading={activating}
              size="sm"
            >
              Ativar assinatura
            </Button>
          </div>
        </div>
      )}

      {/* Change plan (active subscriptions) */}
      {tenant.subscriptionStatus === 'active' && (
        <div className="mt-2">
          {tenant.pendingPlanTier && (
            <p className="text-sm text-yellow-400 mb-3">
              Downgrade para {PLAN_LABELS[tenant.pendingPlanTier]} agendado para o próximo ciclo.
            </p>
          )}
          {!showPlanChange ? (
            <button
              onClick={() => setShowPlanChange(true)}
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              Alterar plano
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-white/60">Selecione o novo plano:</p>
              <div className="flex gap-2">
                {(['lite', 'elite', 'pro'] as PlanTier[]).map((tier) => {
                  const isCurrent = tier === tenant.planTier
                  return (
                    <button
                      key={tier}
                      onClick={() => setSelectedPlan(tier)}
                      disabled={isCurrent}
                      className={`flex flex-col items-center px-5 py-3 rounded-lg text-sm transition-colors ${
                        isCurrent
                          ? 'bg-white/5 text-white/30 cursor-not-allowed'
                          : selectedPlan === tier
                            ? 'bg-blue-600 text-white'
                            : 'bg-white/5 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      <span className="font-medium">{PLAN_LABELS[tier]}</span>
                      <span className={`text-xs mt-0.5 ${
                        isCurrent
                          ? 'text-white/20'
                          : selectedPlan === tier ? 'text-white/70' : 'text-white/40'
                      }`}>
                        {PLAN_PRICES[tier]}/mês
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] mt-1 text-white/30">Atual</span>
                      )}
                    </button>
                  )
                })}
              </div>
              {selectedPlan !== tenant.planTier && (
                <p className="text-xs text-white/40">
                  {PLAN_PRICES_NUM[selectedPlan] > PLAN_PRICES_NUM[tenant.planTier]
                    ? 'Upgrade imediato. Novo valor a partir da próxima cobrança.'
                    : 'Downgrade será aplicado no próximo ciclo de cobrança.'}
                </p>
              )}
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleChangePlan}
                  loading={changingPlan}
                  size="sm"
                  disabled={selectedPlan === tenant.planTier}
                >
                  Confirmar alteração
                </Button>
                <button
                  onClick={() => {
                    setShowPlanChange(false)
                    setSelectedPlan(tenant.planTier)
                  }}
                  className="text-sm text-white/50 hover:text-white"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Proration payment link */}
      {proratedInvoiceUrl && (
        <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
          <AlertTriangleIcon className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="text-yellow-400 font-medium">Cobrança proporcional gerada</p>
            <p className="text-white/60 mt-1">
              Pague a diferença proporcional para completar o upgrade.
            </p>
            <a
              href={proratedInvoiceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-2 text-sm font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
            >
              Pagar agora
              <ExternalLinkIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* Scheduled cancellation notice */}
      {isCanceling && (
        <div className="flex flex-col gap-3 bg-orange-500/10 border border-orange-500/20 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangleIcon className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="text-orange-400 font-medium">Cancelamento agendado</p>
              <p className="text-white/60 mt-1">
                Sua assinatura permanece ativa até{' '}
                <span className="text-white/80 font-medium">
                  {new Date(tenant.cancelsAt!).toLocaleDateString('pt-BR')}
                </span>
                . Após essa data, o acesso será suspenso.
              </p>
            </div>
          </div>

          {!showReactivate ? (
            <div className="flex gap-3 ml-8">
              <button
                onClick={() => setShowReactivate(true)}
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                Continuar assinatura
              </button>
              <button
                onClick={() => {
                  setShowReactivate(true)
                  setSelectedPlan(tenant.planTier)
                }}
                className="text-sm text-white/40 hover:text-white/60 transition-colors"
              >
                Trocar plano
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 ml-8">
              {/* Plan selector */}
              <div className="flex flex-col gap-2">
                <p className="text-sm text-white/60">Plano:</p>
                <div className="flex gap-2">
                  {(['lite', 'elite', 'pro'] as PlanTier[]).map((tier) => (
                    <button
                      key={tier}
                      onClick={() => setSelectedPlan(tier)}
                      className={`flex flex-col items-center px-5 py-3 rounded-lg text-sm transition-colors ${
                        selectedPlan === tier
                          ? 'bg-blue-600 text-white'
                          : 'bg-white/5 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      <span className="font-medium">{PLAN_LABELS[tier]}</span>
                      <span className={`text-xs mt-0.5 ${selectedPlan === tier ? 'text-white/70' : 'text-white/40'}`}>
                        {PLAN_PRICES[tier]}/mês
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Billing type selector */}
              <div className="flex flex-col gap-2">
                <p className="text-sm text-white/60">Forma de pagamento:</p>
                <div className="flex gap-2">
                  {(['PIX', 'BOLETO', 'CREDIT_CARD'] as BillingType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => setBillingType(type)}
                      className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                        billingType === type
                          ? 'bg-blue-600 text-white'
                          : 'bg-white/5 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      {BILLING_TYPE_LABELS[type]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={handleReactivate}
                  loading={reactivating}
                  size="sm"
                >
                  Reativar assinatura
                </Button>
                <button
                  onClick={() => setShowReactivate(false)}
                  className="text-sm text-white/50 hover:text-white"
                >
                  Voltar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cancel subscription */}
      {hasActiveSubscription && !isCanceling && (
        <div className="mt-2 pt-4 border-t border-white/5">
          {!showCancelConfirm ? (
            <button
              onClick={() => setShowCancelConfirm(true)}
              className="text-sm text-white/30 hover:text-red-400 transition-colors"
            >
              Cancelar assinatura
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-white/60">
                Sua assinatura permanecerá ativa até o final do período atual
                {tenant.subscriptionNextDueDate && (
                  <> ({new Date(tenant.subscriptionNextDueDate).toLocaleDateString('pt-BR')})</>
                )}
                .
              </p>
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleCancel}
                  loading={canceling}
                  variant="danger"
                  size="sm"
                >
                  Confirmar cancelamento
                </Button>
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="text-sm text-white/50 hover:text-white"
                >
                  Voltar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}
      {success && <p className="text-sm text-green-400">{success}</p>}
    </section>
  )
}
