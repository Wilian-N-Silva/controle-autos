import Link from 'next/link'
import type { Vehicle } from '@/types'

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  available: { label: 'Disponível', className: 'bg-green-500/20 text-green-400' },
  reserved: { label: 'Reservado', className: 'bg-yellow-500/20 text-yellow-400' },
  sold: { label: 'Vendido', className: 'bg-red-500/20 text-red-400' },
  hidden: { label: 'Rascunho', className: 'bg-white/10 text-white/40' },
}

function formatBrl(value: string): string {
  const num = parseFloat(value)
  if (isNaN(num)) return '-'
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const photos = (vehicle.photos as string[]) ?? []
  const coverPhoto = photos[0]
  const badge = STATUS_BADGE[vehicle.status] ?? STATUS_BADGE.hidden

  return (
    <Link
      href={`/vehicles/${vehicle.id}`}
      className="rounded-xl border border-white/10 bg-white/5 overflow-hidden hover:border-white/20 transition-colors"
    >
      <div className="aspect-video bg-white/5 relative">
        {coverPhoto ? (
          <img
            src={coverPhoto}
            alt={vehicle.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/20 text-sm">
            Sem foto
          </div>
        )}
        <span
          className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full ${badge.className}`}
        >
          {badge.label}
        </span>
      </div>
      <div className="p-4 flex flex-col gap-1">
        <h3 className="font-medium text-sm truncate">{vehicle.title}</h3>
        <p className="text-lg font-semibold">{formatBrl(vehicle.price)}</p>
        <div className="flex items-center gap-3 text-xs text-white/40">
          <span>{vehicle.licensePlate?.toUpperCase()}</span>
          <span>{vehicle.usageValue?.toLocaleString('pt-BR')} km</span>
          <span>
            {vehicle.yearManufacture}/{vehicle.yearModel}
          </span>
        </div>
      </div>
    </Link>
  )
}
