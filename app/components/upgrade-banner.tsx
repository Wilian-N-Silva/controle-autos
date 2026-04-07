'use client'

import { useTenant } from '@/lib/contexts/tenant-context'
import { RocketIcon } from 'lucide-react'
import Link from 'next/link'

export default function UpgradeBanner() {
  const { tenant, isReadOnly, trialDaysRemaining } = useTenant()

  if (!isReadOnly && trialDaysRemaining === null) return null

  // Trial active but approaching expiration
  if (!isReadOnly && trialDaysRemaining !== null && trialDaysRemaining > 0) {
    return (
      <div className="flex items-center justify-between gap-4 bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <RocketIcon className="w-5 h-5 text-blue-400 shrink-0" />
          <p className="text-sm text-blue-300">
            Seu Test-drive expira em{' '}
            <span className="font-semibold">
              {trialDaysRemaining} {trialDaysRemaining === 1 ? 'dia' : 'dias'}
            </span>
            . Faça upgrade para continuar usando.
          </p>
        </div>
        <Link
          href="/settings"
          className="shrink-0 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
        >
          Ver planos
        </Link>
      </div>
    )
  }

  // Trial expired — read-only mode
  if (isReadOnly && tenant.planTier === 'test_drive') {
    return (
      <div className="flex items-center justify-between gap-4 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <RocketIcon className="w-5 h-5 text-red-400 shrink-0" />
          <p className="text-sm text-red-300">
            Seu período de teste expirou. O dashboard está em modo somente leitura.
            Faça upgrade para voltar a usar todas as funcionalidades.
          </p>
        </div>
        <Link
          href="/settings"
          className="shrink-0 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors"
        >
          Fazer upgrade
        </Link>
      </div>
    )
  }

  // Subscription canceled — read-only
  if (isReadOnly && tenant.subscriptionStatus === 'canceled') {
    return (
      <div className="flex items-center justify-between gap-4 bg-orange-500/10 border border-orange-500/20 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <RocketIcon className="w-5 h-5 text-orange-400 shrink-0" />
          <p className="text-sm text-orange-300">
            Sua assinatura foi cancelada. Reative para voltar a usar a plataforma.
          </p>
        </div>
        <Link
          href="/settings"
          className="shrink-0 text-sm font-medium text-orange-400 hover:text-orange-300 transition-colors"
        >
          Reativar
        </Link>
      </div>
    )
  }

  return null
}
