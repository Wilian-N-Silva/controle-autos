'use client'

import { useState, useMemo } from 'react'
import VehicleCard from './vehicle-card'
import type { Vehicle } from '@/types'
import { SearchIcon } from 'lucide-react'
import { Input } from '@/app/components/ui/input'

const STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'available', label: 'Disponivel' },
  { value: 'reserved', label: 'Reservado' },
  { value: 'sold', label: 'Vendido' },
  { value: 'hidden', label: 'Rascunho' },
]

type Props = {
  vehicles: Vehicle[]
  tenantSlug: string
  customDomain: string | null
}

export default function VehicleListClient({
  vehicles,
  tenantSlug,
  customDomain,
}: Props) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return vehicles.filter((v) => {
      if (statusFilter && v.status !== statusFilter) return false
      if (q) {
        const haystack = `${v.brand} ${v.model} ${v.licensePlate}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [vehicles, search, statusFilter])

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar marca, modelo ou placa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-md border border-input bg-[var(--bg-sunken)] px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-border bg-card py-20 text-center">
          <p className="text-muted-foreground">
            {vehicles.length === 0
              ? 'Nenhum veiculo cadastrado'
              : 'Nenhum veiculo encontrado para os filtros selecionados'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              tenantSlug={tenantSlug}
              customDomain={customDomain}
            />
          ))}
        </div>
      )}
    </>
  )
}
