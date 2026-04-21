'use client'

import { useState } from 'react'
import Button from '@/app/components/button'
import type { OnboardingData } from '../actions'

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export default function StepProfile({
  data,
  onNext,
}: {
  data: OnboardingData
  onNext: (data: Partial<OnboardingData>) => Promise<{ success: boolean; error?: string }>
}) {
  const [userName, setUserName] = useState(data.userName ?? '')
  const [userWhatsapp, setUserWhatsapp] = useState(
    data.userWhatsapp ? formatPhone(data.userWhatsapp) : '',
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (!userName.trim()) {
      setError('Nome é obrigatório')
      setLoading(false)
      return
    }

    const rawPhone = userWhatsapp.replace(/\D/g, '')
    if (rawPhone.length < 10) {
      setError('WhatsApp inválido')
      setLoading(false)
      return
    }

    const result = await onNext({ userName: userName.trim(), userWhatsapp: rawPhone })
    if (!result.success) {
      setError(result.error ?? 'Erro ao salvar')
    }

    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">Seus dados</h2>
        <p className="text-sm text-white/50 mt-1">
          Informações para comunicação e suporte.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="userName" className="text-sm text-white/70">
            Nome *
          </label>
          <input
            id="userName"
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Seu nome completo"
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="userWhatsapp" className="text-sm text-white/70">
            WhatsApp *
          </label>
          <input
            id="userWhatsapp"
            type="tel"
            value={userWhatsapp}
            onChange={(e) => setUserWhatsapp(formatPhone(e.target.value))}
            placeholder="(11) 99999-9999"
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            required
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex justify-end">
        <Button type="submit" loading={loading}>
          Continuar
        </Button>
      </div>
    </form>
  )
}
