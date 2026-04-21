'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Input } from '@/app/components/ui/input'
import Button from '@/app/components/button'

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
  const selectClass =
    'h-10 rounded-md border border-input bg-[var(--bg-sunken)] px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring sm:w-auto'

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <select
        value={searchParams.get('status') ?? ''}
        onChange={(e) => updateParam('status', e.target.value)}
        className={selectClass}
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
        className={selectClass}
      >
        <option value="">Todas as origens</option>
        <option value="form">Formulario</option>
        <option value="whatsapp">WhatsApp</option>
      </select>

      {vehicles.length > 0 && (
        <select
          value={searchParams.get('vehicleId') ?? ''}
          onChange={(e) => updateParam('vehicleId', e.target.value)}
          className={`${selectClass} sm:max-w-52`}
        >
          <option value="">Todos os veiculos</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.title}
            </option>
          ))}
        </select>
      )}

      <Input
        type="date"
        value={searchParams.get('from') ?? ''}
        onChange={(e) => updateParam('from', e.target.value)}
        placeholder="De"
        className="sm:w-auto"
      />

      <Input
        type="date"
        value={searchParams.get('to') ?? ''}
        onChange={(e) => updateParam('to', e.target.value)}
        placeholder="Ate"
        className="sm:w-auto"
      />

      {hasFilters && (
        <Button
          onClick={clearAll}
          variant="ghost"
          size="sm"
          className="sm:ml-auto"
        >
          Limpar filtros
        </Button>
      )}
    </div>
  )
}
