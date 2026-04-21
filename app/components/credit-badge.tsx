'use client'

import { useEffect, useState, useCallback } from 'react'
import { getCreditBalance } from '../platform/(dashboard)/vehicles/actions-ai'
import { Sparkles } from 'lucide-react'
import type { CreditBalance } from '@/types'
import { CREDIT_UPDATE_EVENT } from '@/lib/credits/client'

export default function CreditBadge() {
  const [balance, setBalance] = useState<CreditBalance | null>(null)

  const refresh = useCallback(() => {
    getCreditBalance().then(setBalance).catch(() => {})
  }, [])

  useEffect(() => {
    refresh()

    const handler = () => refresh()
    window.addEventListener(CREDIT_UPDATE_EVENT, handler)
    return () => window.removeEventListener(CREDIT_UPDATE_EVENT, handler)
  }, [refresh])

  if (!balance) return null

  return (
    <div className="flex items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent px-3 py-2 text-sm">
      <Sparkles className="h-4 w-4 text-[var(--status-warning-fg)]" />
      <div className="flex flex-col">
        <span className="font-medium text-sidebar-accent-foreground">
          {balance.total} creditos
        </span>
        <span className="text-xs text-muted-foreground">
          {balance.monthly} mensal · {balance.topup} avulso
        </span>
      </div>
    </div>
  )
}
