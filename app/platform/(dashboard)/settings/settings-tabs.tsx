'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils/cn'

const TABS = [
  { key: 'loja', label: 'Loja' },
  { key: 'assinatura', label: 'Assinatura' },
  { key: 'integracoes', label: 'Integracoes' },
  { key: 'dominio', label: 'Dominio' },
  { key: 'seguranca', label: 'Seguranca' },
  { key: 'senha', label: 'Senha' },
] as const

export type SettingsTab = (typeof TABS)[number]['key']

export default function SettingsTabs({ active }: { active: SettingsTab }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  function handleTabChange(tab: SettingsTab) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', tab)
    router.push(`/settings?${params.toString()}`)
  }

  return (
    <div className="mb-6 overflow-x-auto border-b border-border">
      <div className="flex min-w-max gap-1">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => handleTabChange(key)}
            className={cn(
              'relative px-4 py-2.5 text-sm font-medium transition-colors',
              active === key
                ? 'text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
            {active === key && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
