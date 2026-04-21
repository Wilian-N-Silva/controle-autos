'use client'

import Link from 'next/link'
import {
  ArrowRightIcon,
  CarFrontIcon,
  GaugeIcon,
  MapPinIcon,
  SearchIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
} from 'lucide-react'
import type { StorefrontTenant, StorefrontVehicle } from './types'
import {
  formatBrl,
  formatMileage,
  formatStorefrontLocation,
  normalizeSearch,
  TRANSMISSION_LABELS,
} from './format'

type StorefrontHomeViewProps = {
  tenant: StorefrontTenant
  vehicles: StorefrontVehicle[]
  query?: string
  statusFilter?: 'all' | 'reserved'
  vehiclePathBase?: string
  previewMode?: boolean
  onQueryChange?: (value: string) => void
  onStatusFilterChange?: (value: 'all' | 'reserved') => void
}

export default function StorefrontHomeView({
  tenant,
  vehicles,
  query = '',
  statusFilter = 'all',
  vehiclePathBase = '/veiculo',
  previewMode = false,
  onQueryChange,
  onStatusFilterChange,
}: StorefrontHomeViewProps) {
  const normalizedQuery = normalizeSearch(query.trim())
  const filteredVehicles = vehicles.filter((vehicle) => {
    const searchable = normalizeSearch(
      `${vehicle.title} ${vehicle.brand} ${vehicle.model} ${vehicle.version} ${vehicle.color}`,
    )
    const matchesStatus =
      statusFilter === 'all' ? true : vehicle.status === statusFilter
    const matchesQuery = normalizedQuery
      ? searchable.includes(normalizedQuery)
      : true

    return matchesStatus && matchesQuery
  })
  const featureVehicle =
    vehicles.find((vehicle) => vehicle.featured) ?? vehicles[0]
  const reservedCount = vehicles.filter(
    (vehicle) => vehicle.status === 'reserved',
  ).length
  const availableCount = vehicles.length - reservedCount
  const location = formatStorefrontLocation(
    tenant.addressCity,
    tenant.addressState,
  )
  const controlled = Boolean(onQueryChange || onStatusFilterChange)

  function vehicleHref(vehicle: StorefrontVehicle) {
    return previewMode ? '#preview-vehicle' : `${vehiclePathBase}/${vehicle.slug}`
  }

  return (
    <div className="bg-[#f5f6f8] text-zinc-950">
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.78fr)] lg:items-center lg:py-10">
          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
              {location && (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2.5 py-1">
                  <MapPinIcon className="h-4 w-4" />
                  {location}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--tenant-primary-soft)] px-2.5 py-1 text-[var(--tenant-accent-text)]">
                <ShieldCheckIcon className="h-4 w-4" />
                Estoque revisado
              </span>
            </div>

            <h1 className="max-w-4xl text-4xl font-semibold leading-tight tracking-normal text-zinc-950 sm:text-5xl">
              {tenant.businessName}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600">
              Compare veiculos com fotos, historico de atendimento da loja e
              contato direto para negociar sem perder tempo.
            </p>

            <form
              className="mt-7 grid gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-2 sm:grid-cols-[minmax(0,1fr)_180px_auto]"
              onSubmit={(event) => {
                if (previewMode) event.preventDefault()
              }}
            >
              <label className="relative block">
                <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  name="q"
                  value={controlled ? query : undefined}
                  defaultValue={controlled ? undefined : query}
                  onChange={(event) => onQueryChange?.(event.target.value)}
                  placeholder="Buscar por modelo, versao ou cor"
                  className="h-11 w-full rounded-md border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-950 outline-none transition-colors placeholder:text-zinc-400 focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
                />
              </label>
              <label className="relative block">
                <SlidersHorizontalIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <select
                  name="status"
                  value={controlled ? statusFilter : undefined}
                  defaultValue={controlled ? undefined : statusFilter}
                  onChange={(event) =>
                    onStatusFilterChange?.(
                      event.target.value === 'reserved' ? 'reserved' : 'all',
                    )
                  }
                  className="h-11 w-full rounded-md border border-zinc-200 bg-white pl-9 pr-8 text-sm text-zinc-950 outline-none transition-colors focus:border-[var(--tenant-primary-border)] focus:ring-2 focus:ring-[var(--tenant-primary-soft-strong)]"
                >
                  <option value="all">Todos</option>
                  <option value="reserved">Reservados</option>
                </select>
              </label>
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[var(--tenant-primary)] px-5 text-sm font-semibold text-[var(--tenant-on-primary)] transition-colors hover:bg-[var(--tenant-primary-hover)] hover:text-[var(--tenant-on-primary-hover)]"
              >
                <SearchIcon className="h-4 w-4" />
                Filtrar
              </button>
            </form>

            <div className="mt-6 grid max-w-xl grid-cols-3 divide-x divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
              <Metric label="No estoque" value={String(vehicles.length)} />
              <Metric label="Disponiveis" value={String(availableCount)} />
              <Metric label="Reservados" value={String(reservedCount)} />
            </div>
          </div>

          {featureVehicle ? (
            <FeaturedVehicle
              vehicle={featureVehicle}
              href={vehicleHref(featureVehicle)}
              previewMode={previewMode}
            />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 text-sm text-zinc-400">
              Estoque em breve
            </div>
          )}
        </div>
      </section>

      <main id="estoque" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--tenant-accent-text)]">
              Vitrine
            </p>
            <h2 className="text-2xl font-semibold text-zinc-950">
              Veiculos em destaque
            </h2>
          </div>
          <p className="text-sm text-zinc-500">
            {filteredVehicles.length}{' '}
            {filteredVehicles.length === 1
              ? 'resultado encontrado'
              : 'resultados encontrados'}
          </p>
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 text-center">
            <CarFrontIcon className="h-9 w-9 text-zinc-300" />
            <h2 className="mt-4 text-lg font-semibold text-zinc-900">
              Nenhum veiculo encontrado
            </h2>
            <p className="mt-2 max-w-md text-sm text-zinc-500">
              Ajuste a busca ou fale com a loja para receber sugestoes
              compativeis com o que voce procura.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                href={vehicleHref(vehicle)}
                previewMode={previewMode}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-4 py-3">
      <p className="text-xl font-semibold text-zinc-950">{value}</p>
      <p className="mt-0.5 text-xs text-zinc-500">{label}</p>
    </div>
  )
}

function FeaturedVehicle({
  vehicle,
  href,
  previewMode,
}: {
  vehicle: StorefrontVehicle
  href: string
  previewMode: boolean
}) {
  const coverPhoto = vehicle.photos[0]
  const content = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100">
        {coverPhoto ? (
          <img
            src={coverPhoto}
            alt={vehicle.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
            Foto em breve
          </div>
        )}
        {vehicle.featured && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold text-zinc-800 shadow-sm">
            <SparklesIcon className="h-3.5 w-3.5 text-[var(--tenant-accent-text)]" />
            Destaque
          </span>
        )}
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <p className="text-sm text-zinc-500">
            {vehicle.featured ? 'Destaque do estoque' : 'Novidade no estoque'}
          </p>
          <h2 className="mt-1 line-clamp-2 text-lg font-semibold text-zinc-950">
            {vehicle.title}
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            {vehicle.yearManufacture}/{vehicle.yearModel} |{' '}
            {formatMileage(vehicle.usageValue, vehicle.usageUnitType)}
          </p>
        </div>
        <div className="sm:text-right">
          <strong className="block text-2xl font-semibold text-[var(--tenant-accent-text)]">
            {formatBrl(vehicle.promotionalPrice ?? vehicle.price)}
          </strong>
          <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950">
            Ver detalhes
            <ArrowRightIcon className="h-4 w-4" />
          </span>
        </div>
      </div>
    </>
  )

  if (previewMode) {
    return (
      <a
        href={href}
        className="group overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-lg"
      >
        {content}
      </a>
    )
  }

  return (
    <Link
      href={href}
      className="group overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-lg"
    >
      {content}
    </Link>
  )
}

function VehicleCard({
  vehicle,
  href,
  previewMode,
}: {
  vehicle: StorefrontVehicle
  href: string
  previewMode: boolean
}) {
  const coverPhoto = vehicle.photos[0]
  const isReserved = vehicle.status === 'reserved'
  const price = vehicle.promotionalPrice ?? vehicle.price
  const content = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100">
        {coverPhoto ? (
          <img
            src={coverPhoto}
            alt={vehicle.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
            Foto em breve
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-xs font-semibold text-zinc-800 shadow-sm">
          {vehicle.yearManufacture}/{vehicle.yearModel}
        </span>
        {vehicle.featured && (
          <span className="absolute left-3 bottom-3 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2 py-1 text-xs font-semibold text-zinc-800 shadow-sm">
            <SparklesIcon className="h-3.5 w-3.5 text-[var(--tenant-accent-text)]" />
            Destaque
          </span>
        )}
        {isReserved && (
          <span className="absolute right-3 top-3 rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
            Reservado
          </span>
        )}
      </div>
      <div className="flex h-64 flex-col gap-4 p-4">
        <div className="min-w-0">
          <h3 className="line-clamp-2 min-h-12 font-semibold leading-6 text-zinc-950">
            {vehicle.title}
          </h3>
          <p className="mt-1 line-clamp-1 text-sm text-zinc-500">
            {vehicle.brand} {vehicle.model} {vehicle.version}
          </p>
        </div>

        <div>
          {vehicle.promotionalPrice && (
            <p className="text-sm text-zinc-400 line-through">
              {formatBrl(vehicle.price)}
            </p>
          )}
          <p className="text-2xl font-semibold text-[var(--tenant-accent-text)]">
            {formatBrl(price)}
          </p>
        </div>

        <div className="mt-auto grid grid-cols-3 gap-2 text-xs text-zinc-500">
          <span className="inline-flex items-center gap-1">
            <GaugeIcon className="h-3.5 w-3.5" />
            {formatMileage(vehicle.usageValue, vehicle.usageUnitType)}
          </span>
          <span className="truncate">
            {TRANSMISSION_LABELS[vehicle.transmissionType] ??
              vehicle.transmissionType}
          </span>
          <span className="truncate">{vehicle.color}</span>
        </div>

        <span className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--tenant-primary)] px-4 text-sm font-semibold text-[var(--tenant-on-primary)] transition-colors group-hover:bg-[var(--tenant-primary-hover)] group-hover:text-[var(--tenant-on-primary-hover)]">
          Ver oferta
          <ArrowRightIcon className="h-4 w-4" />
        </span>
      </div>
    </>
  )

  const className =
    'group overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg'

  if (previewMode) {
    return (
      <a href={href} className={className}>
        {content}
      </a>
    )
  }

  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  )
}
