'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

type Vehicle = { id: string; title: string }

export default function LeadFilters({ vehicles }: { vehicles: Vehicle[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      router.push(`/leads?${params.toString()}`)
    },
    [router, searchParams],
  )

  const clearAll = useCallback(() => {
    router.push('/leads')
  }, [router])

  const hasFilters = searchParams.toString().length > 0

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        value={searchParams.get('status') ?? ''}
        onChange={(e) => updateParam('status', e.target.value)}
        className="bg-nocturne-800 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500/50"
      >
        <option value="">Todos os status</option>
        <option value="new">Novo</option>
        <option value="in_progress">Em andamento</option>
        <option value="converted">Convertido</option>
        <option value="lost">Perdido</option>
      </select>

      <select
        value={searchParams.get('source') ?? ''}
        onChange={(e) => updateParam('source', e.target.value)}
        className="bg-nocturne-800 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500/50"
      >
        <option value="">Todas as origens</option>
        <option value="form">Formulário</option>
        <option value="whatsapp">WhatsApp</option>
      </select>

      {vehicles.length > 0 && (
        <select
          value={searchParams.get('vehicleId') ?? ''}
          onChange={(e) => updateParam('vehicleId', e.target.value)}
          className="bg-nocturne-800 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500/50 max-w-[200px]"
        >
          <option value="">Todos os veículos</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.title}
            </option>
          ))}
        </select>
      )}

      <input
        type="date"
        value={searchParams.get('from') ?? ''}
        onChange={(e) => updateParam('from', e.target.value)}
        placeholder="De"
        className="bg-nocturne-800 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500/50"
      />

      <input
        type="date"
        value={searchParams.get('to') ?? ''}
        onChange={(e) => updateParam('to', e.target.value)}
        placeholder="Até"
        className="bg-nocturne-800 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500/50"
      />

      {hasFilters && (
        <button
          onClick={clearAll}
          className="text-xs text-white/40 hover:text-white/60 transition-colors"
        >
          Limpar filtros
        </button>
      )}
    </div>
  )
}
