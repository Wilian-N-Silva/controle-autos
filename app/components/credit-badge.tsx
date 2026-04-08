'use client'

import { useEffect, useState, useCallback } from 'react'
import { getCreditBalance } from '../platform/(dashboard)/vehicles/actions-ai'
import { Sparkles } from 'lucide-react'
import type { CreditBalance } from '@/types'

export default function CreditBadge() {
  const [balance, setBalance] = useState<CreditBalance | null>(null)

  const refresh = useCallback(() => {
    getCreditBalance().then(setBalance).catch(() => {})
  }, [])

  useEffect(() => {
    refresh()

    // Listen for credit-consuming events to refresh
    const handler = () => refresh()
    window.addEventListener('credit-update', handler)
    return () => window.removeEventListener('credit-update', handler)
  }, [refresh])

  if (!balance) return null

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-xl text-sm">
      <Sparkles className="w-4 h-4 text-amber-400" />
      <div className="flex flex-col">
        <span className="text-white/80 font-medium">{balance.total} créditos</span>
        <span className="text-xs text-white/40">
          {balance.monthly} mensal · {balance.topup} avulso
        </span>
      </div>
    </div>
  )
}
