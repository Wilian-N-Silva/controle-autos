'use client'

import { useState, useEffect, useCallback } from 'react'
import Button from '@/app/components/button'
import { checkSlug } from '../actions'
import type { OnboardingData } from '../actions'

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export default function StepCommunication({
  data,
  onNext,
}: {
  data: OnboardingData
  onNext: (data: Partial<OnboardingData>) => Promise<{ success: boolean; error?: string }>
}) {
  const [slug, setSlug] = useState(data.slug ?? slugify(data.businessName ?? ''))
  const [slugEdited, setSlugEdited] = useState(!!data.slug)
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null)
  const [unitWhatsapp, setUnitWhatsapp] = useState(
    data.unitWhatsapp ? formatPhone(data.unitWhatsapp) : '',
  )
  const [unitEmail, setUnitEmail] = useState(data.unitEmail ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'localhost:3000'

  // Check slug availability
  const checkAvailability = useCallback(async (s: string) => {
    if (s.length < 3) {
      setSlugAvailable(null)
      return
    }
    const result = await checkSlug(s)
    setSlugAvailable(result.available)
  }, [])

  useEffect(() => {
    if (slug.length >= 3) {
      const timeout = setTimeout(() => checkAvailability(slug), 300)
      return () => clearTimeout(timeout)
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSlugAvailable(null)
    }
  }, [slug, checkAvailability])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await onNext({
      slug,
      unitWhatsapp: unitWhatsapp.replace(/\D/g, '') || undefined,
      unitEmail: unitEmail.trim() || undefined,
    })
    if (!result.success) {
      setError(result.error ?? 'Erro ao salvar')
    }

    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">Comunicação da unidade</h2>
        <p className="text-sm text-white/50 mt-1">
          Configure a presença pública e canais de contato.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="slug" className="text-sm text-white/70">
            Endereço da vitrine *
          </label>
          <div className="flex items-center gap-0">
            <input
              id="slug"
              type="text"
              value={slug}
              onChange={(e) => {
                setSlug(slugify(e.target.value))
                setSlugEdited(true)
              }}
              className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-l-lg text-sm focus:outline-none focus:border-blue-500"
            />
            <span className="px-3 py-2.5 bg-white/3 border border-l-0 border-white/10 rounded-r-lg text-sm text-white/40">
              .{rootDomain}
            </span>
          </div>
          {slug.length >= 3 && slugAvailable !== null && (
            <p className={`text-xs ${slugAvailable ? 'text-green-400' : 'text-red-400'}`}>
              {slugAvailable ? 'Disponível' : 'Já está em uso'}
            </p>
          )}
          <p className="text-xs text-white/30">
            Domínio próprio pode ser configurado depois nas configurações.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="unitWhatsapp" className="text-sm text-white/70">
            WhatsApp da unidade
          </label>
          <input
            id="unitWhatsapp"
            type="tel"
            value={unitWhatsapp}
            onChange={(e) => setUnitWhatsapp(formatPhone(e.target.value))}
            placeholder="(11) 99999-9999"
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
          <p className="text-xs text-white/30">
            Número exibido para clientes na vitrine.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="unitEmail" className="text-sm text-white/70">
            E-mail da unidade
          </label>
          <input
            id="unitEmail"
            type="email"
            value={unitEmail}
            onChange={(e) => setUnitEmail(e.target.value)}
            placeholder="contato@suaunidade.com.br"
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex justify-end">
        <Button type="submit" loading={loading} disabled={slugAvailable === false}>
          Continuar
        </Button>
      </div>
    </form>
  )
}
