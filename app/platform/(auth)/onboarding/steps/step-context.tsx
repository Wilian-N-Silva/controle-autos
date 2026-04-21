'use client'

import { useState } from 'react'
import Button from '@/app/components/button'
import type { OnboardingData } from '../actions'

const REFERRAL_OPTIONS = [
  'Google',
  'Instagram',
  'Facebook',
  'YouTube',
  'Indicação de amigo',
  'Outro',
]

const PLATFORM_OPTIONS = [
  'Nenhuma',
  'OLX',
  'Webmotors',
  'iCarros',
  'Mercado Livre',
  'Kavak',
  'Outro',
]

export default function StepContext({
  data,
  onNext,
  onSkip,
}: {
  data: OnboardingData
  onNext: (data: Partial<OnboardingData>) => Promise<{ success: boolean }>
  onSkip: () => void
}) {
  const [referralSource, setReferralSource] = useState(data.referralSource ?? '')
  const [referralSourceOther, setReferralSourceOther] = useState(data.referralSourceOther ?? '')
  const [currentPlatforms, setCurrentPlatforms] = useState<string[]>(data.currentPlatforms ?? [])
  const [loading, setLoading] = useState(false)

  function togglePlatform(platform: string) {
    if (platform === 'Nenhuma') {
      setCurrentPlatforms((prev) => prev.includes('Nenhuma') ? [] : ['Nenhuma'])
      return
    }
    setCurrentPlatforms((prev) => {
      const without = prev.filter((p) => p !== 'Nenhuma')
      return without.includes(platform)
        ? without.filter((p) => p !== platform)
        : [...without, platform]
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await onNext({
      referralSource,
      referralSourceOther: referralSource === 'Outro' ? referralSourceOther : undefined,
      currentPlatforms,
    })
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">Contexto comercial</h2>
        <p className="text-sm text-white/50 mt-1">
          Nos ajude a entender melhor seu negócio. (opcional)
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/70">
            Como conheceu a Controle.autos?
          </label>
          <div className="flex flex-wrap gap-2">
            {REFERRAL_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setReferralSource(opt)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  referralSource === opt
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {referralSource === 'Outro' && (
            <input
              type="text"
              value={referralSourceOther}
              onChange={(e) => setReferralSourceOther(e.target.value)}
              placeholder="Como nos encontrou?"
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500 mt-1"
            />
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-white/70">
            Quais plataformas usa hoje?
          </label>
          <p className="text-xs text-white/30">Selecione todas que se aplicam</p>
          <div className="flex flex-wrap gap-2">
            {PLATFORM_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => togglePlatform(opt)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  currentPlatforms.includes(opt)
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onSkip}
          className="text-sm text-white/40 hover:text-white/60 transition-colors"
        >
          Pular
        </button>
        <Button type="submit" loading={loading}>
          Continuar
        </Button>
      </div>
    </form>
  )
}
