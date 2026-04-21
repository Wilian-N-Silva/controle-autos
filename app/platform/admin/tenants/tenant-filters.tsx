'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useRef } from 'react'

export default function TenantFilters({
  search,
  plan,
  status,
}: {
  search?: string
  plan?: string
  status?: string
}) {
  const router = useRouter()
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const updateParams = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(window.location.search)
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      params.delete('page')
      router.push(`/admin/tenants?${params.toString()}`)
    },
    [router],
  )

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    clearTimeout(timerRef.current)
    const val = e.target.value
    timerRef.current = setTimeout(() => updateParams('search', val), 300)
  }

  const selectClass =
    'bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500'

  return (
    <div className="flex flex-wrap gap-3">
      <input
        type="text"
        defaultValue={search}
        onChange={handleSearch}
        placeholder="Buscar por nome, slug, CNPJ ou email..."
        className="bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2 w-80 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:text-white/30"
      />

      <select
        defaultValue={plan ?? ''}
        onChange={(e) => updateParams('plan', e.target.value)}
        className={selectClass}
      >
        <option value="">Todos os planos</option>
        <option value="test_drive">Test-drive</option>
        <option value="start">Start</option>
        <option value="turbo">Turbo</option>
      </select>

      <select
        defaultValue={status ?? ''}
        onChange={(e) => updateParams('status', e.target.value)}
        className={selectClass}
      >
        <option value="">Todos os status</option>
        <option value="trialing">Trialing</option>
        <option value="pending">Pendente</option>
        <option value="active">Ativo</option>
        <option value="past_due">Inadimplente</option>
        <option value="canceled">Cancelado</option>
      </select>
    </div>
  )
}
