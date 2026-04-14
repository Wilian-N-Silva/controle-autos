'use client'

import { useRouter, useSearchParams } from 'next/navigation'

const TABS = [
  { key: 'loja', label: 'Loja' },
  { key: 'assinatura', label: 'Assinatura' },
  { key: 'integracoes', label: 'Integrações' },
  { key: 'dominio', label: 'Domínio' },
  { key: 'seguranca', label: 'Segurança' },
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
    <div className="flex gap-1 border-b border-white/10 mb-6">
      {TABS.map(({ key, label }) => (
        <button
          key={key}
          onClick={() => handleTabChange(key)}
          className={`px-4 py-2.5 text-sm font-medium transition-colors relative ${
            active === key
              ? 'text-white'
              : 'text-white/40 hover:text-white/60'
          }`}
        >
          {label}
          {active === key && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
          )}
        </button>
      ))}
    </div>
  )
}
