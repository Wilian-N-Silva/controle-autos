import type { VehicleInsert } from '@/types'
import Image from 'next/image'

type Props = {
  data: (Partial<VehicleInsert> & { logoUrl?: string }) | null
  loading: boolean
  isImported?: boolean
}

export default function VehicleConfirmationCard({
  data,
  loading,
  isImported,
}: Props) {
  if (loading) {
    return (
      <div className="w-full max-w-120 bg-white/5 rounded-2xl">
        <div className="flex flex-row gap-4 p-4 items-center animate-pulse">
          <div className="size-16 aspect-square bg-white rounded-md" />
          <div className="flex flex-col w-full gap-2">
            <span className="bg-white h-2 rounded w-56" />
            <div className="grid grid-cols-3 gap-2">
              <span className="bg-white col-span-1 h-2 rounded" />
              <span className="bg-white col-span-1 h-2 rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  const brandLabel = data?.brand ?? '—'
  const modelLabel = data?.model ?? '—'
  const yearLabel =
    data?.yearManufacture && data?.yearModel
      ? `${data.yearManufacture}/${data.yearModel}`
      : data?.yearManufacture ?? data?.yearModel ?? ''

  return (
    <div className="flex flex-row gap-4 items-center bg-white/5 p-4 rounded-2xl">
      <div className="size-16 aspect-square bg-white rounded-md overflow-hidden flex items-center justify-center">
        {data?.brand ? (
          <Image
            src={data.logoUrl || `/logos/${data.brand}.png`}
            alt=""
            width={64}
            height={64}
            unoptimized
          />
        ) : (
          <span className="text-neutral-400 text-xs">?</span>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="uppercase font-medium">
            {brandLabel} - {modelLabel}
            {yearLabel && ` - ${yearLabel}`}
          </span>
          {isImported && (
            <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full font-medium uppercase tracking-wide">
              Importado
            </span>
          )}
        </div>
        <div className="flex flex-row gap-2 text-white/50 text-sm">
          {data?.color && <span className="capitalize">{data.color}</span>}
          {data?.fuelType && (
            <span className="capitalize">{data.fuelType}</span>
          )}
          {!data?.color && !data?.fuelType && (
            <span className="text-white/30 italic">Dados parciais</span>
          )}
        </div>
      </div>
    </div>
  )
}
