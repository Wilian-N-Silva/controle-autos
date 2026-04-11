'use client'

import { useState, useMemo } from 'react'
import VehicleCard from './vehicle-card'
import type { Vehicle } from '@/types'
import { SearchIcon } from 'lucide-react'

const STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'available', label: 'Disponível' },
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
      {/* Filter bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            placeholder="Buscar marca, modelo ou placa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white/80 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <p className="text-white/40">
            {vehicles.length === 0
              ? 'Nenhum veículo cadastrado'
              : 'Nenhum veículo encontrado para os filtros selecionados'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
