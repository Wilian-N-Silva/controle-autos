'use client'

import { useTenant } from '@/lib/contexts/tenant-context'
import { RocketIcon } from 'lucide-react'
import Link from 'next/link'
import Button from './button'

export default function UpgradeBanner() {
  const { tenant, isReadOnly, trialDaysRemaining } = useTenant()

  if (!isReadOnly && trialDaysRemaining === null) return null

  if (!isReadOnly && trialDaysRemaining !== null && trialDaysRemaining > 0) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-[var(--status-info-border)] bg-[var(--status-info-bg-subtle)] px-4 py-3 text-[var(--status-info-fg)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <RocketIcon className="h-5 w-5 shrink-0" />
          <p className="text-sm">
            Seu Test-drive expira em{' '}
            <span className="font-semibold">
              {trialDaysRemaining} {trialDaysRemaining === 1 ? 'dia' : 'dias'}
            </span>
            . Faca upgrade para continuar usando.
          </p>
        </div>
        <Link
          href="/settings"
          className="shrink-0 text-sm font-medium underline-offset-4 hover:underline"
        >
          Ver planos
        </Link>
      </div>
    )
  }

  if (isReadOnly && tenant.planTier === 'test_drive') {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-[var(--status-error-border)] bg-[var(--status-error-bg-subtle)] px-4 py-3 text-[var(--status-error-fg)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <RocketIcon className="h-5 w-5 shrink-0" />
          <p className="text-sm">
            Seu periodo de teste expirou. O dashboard esta em modo somente
            leitura. Faca upgrade para voltar a usar todas as funcionalidades.
          </p>
        </div>
        <Button href="/settings" variant="danger" size="sm" className="shrink-0">
          Fazer upgrade
        </Button>
      </div>
    )
  }

  if (isReadOnly && tenant.subscriptionStatus === 'canceled') {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-[var(--status-warning-border)] bg-[var(--status-warning-bg-subtle)] px-4 py-3 text-[var(--status-warning-fg)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <RocketIcon className="h-5 w-5 shrink-0" />
          <p className="text-sm">
            Sua assinatura foi cancelada. Reative para voltar a usar a plataforma.
          </p>
        </div>
        <Link
          href="/settings"
          className="shrink-0 text-sm font-medium underline-offset-4 hover:underline"
        >
          Reativar
        </Link>
      </div>
    )
  }

  return null
}
