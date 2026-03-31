'use client'

import { useState, useTransition } from 'react'
import Button from '@/app/components/button'
import { updateVehicleStatus, deleteVehicle } from '../actions'
import type { VehicleStatus } from '@/types'

const STATUS_TRANSITIONS: Record<string, { value: VehicleStatus; label: string }[]> = {
  available: [
    { value: 'reserved', label: 'Reservar' },
    { value: 'sold', label: 'Marcar vendido' },
    { value: 'hidden', label: 'Ocultar' },
  ],
  reserved: [
    { value: 'available', label: 'Disponibilizar' },
    { value: 'sold', label: 'Marcar vendido' },
    { value: 'hidden', label: 'Ocultar' },
  ],
  sold: [
    { value: 'available', label: 'Disponibilizar' },
    { value: 'hidden', label: 'Ocultar' },
  ],
  hidden: [{ value: 'available', label: 'Publicar' }],
}

export default function VehicleDetailClient({
  vehicleId,
  currentStatus,
}: {
  vehicleId: string
  currentStatus: string
}) {
  const [isPending, startTransition] = useTransition()
  const [showStatusMenu, setShowStatusMenu] = useState(false)

  const transitions = STATUS_TRANSITIONS[currentStatus] ?? []

  function handleStatusChange(status: VehicleStatus) {
    setShowStatusMenu(false)
    startTransition(async () => {
      await updateVehicleStatus(vehicleId, status)
    })
  }

  function handleDelete() {
    if (!confirm('Tem certeza que deseja excluir este veículo?')) return
    startTransition(async () => {
      await deleteVehicle(vehicleId)
    })
  }

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowStatusMenu(!showStatusMenu)}
          loading={isPending}
        >
          Alterar status
        </Button>
        {showStatusMenu && (
          <div className="absolute right-0 top-full mt-1 bg-nocturne-900 border border-white/10 rounded-lg shadow-xl z-10 min-w-40">
            {transitions.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => handleStatusChange(t.value)}
                className="w-full text-left px-4 py-2 text-sm hover:bg-white/10 transition-colors first:rounded-t-lg last:rounded-b-lg"
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <Button variant="danger" size="sm" onClick={handleDelete} loading={isPending}>
        Excluir
      </Button>
    </div>
  )
}
