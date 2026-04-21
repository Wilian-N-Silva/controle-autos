'use client'

import Link from 'next/link'
import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  CalendarIcon,
  CarFrontIcon,
  CheckCircle2Icon,
  FuelIcon,
  GaugeIcon,
  PaletteIcon,
  SettingsIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { StorefrontTenant, StorefrontVehicle } from './types'
import {
  FUEL_LABELS,
  TRANSMISSION_LABELS,
  formatBrl,
  formatMileage,
  formatStorefrontLocation,
} from './format'
import StorefrontPhotoGallery from './storefront-photo-gallery'

type StorefrontVehicleDetailViewProps = {
  tenant: StorefrontTenant
  vehicle: StorefrontVehicle
  backHref?: string
  previewMode?: boolean
  children?: ReactNode
}

export default function StorefrontVehicleDetailView({
  tenant,
  vehicle,
  backHref = '/',
  previewMode = false,
  children,
}: StorefrontVehicleDetailViewProps) {
  const isReserved = vehicle.status === 'reserved'
  const hasPromo =
    vehicle.promotionalPrice &&
    parseFloat(vehicle.promotionalPrice) < parseFloat(vehicle.price)
  const displayPrice = hasPromo ? vehicle.promotionalPrice! : vehicle.price
  const options = vehicle.options ?? []
  const location = formatStorefrontLocation(
    tenant.addressCity,
    tenant.addressState,
  )

  return (
    <div id="preview-vehicle" className="bg-[#f5f6f8] text-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        {previewMode ? (
          <a
            href="#estoque"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-950"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Voltar para vitrine
          </a>
        ) : (
          <Link
            href={backHref}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-950"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Voltar para vitrine
          </Link>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.65fr)]">
          <div className="min-w-0">
            <StorefrontPhotoGallery photos={vehicle.photos} alt={vehicle.title} />

            {vehicle.aiDescription && (
              <section className="mt-8 rounded-lg border border-zinc-200 bg-white p-5">
                <p className="text-sm font-medium text-[var(--tenant-accent-text)]">
                  Descricao
                </p>
                <h2 className="mt-1 text-xl font-semibold text-zinc-950">
                  Sobre este veiculo
                </h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-zinc-600">
                  {vehicle.aiDescription}
                </p>
              </section>
            )}

            {options.length > 0 && (
              <section className="mt-6 rounded-lg border border-zinc-200 bg-white p-5">
                <p className="text-sm font-medium text-[var(--tenant-accent-text)]">
                  Opcionais
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {options.map((option) => (
                    <span
                      key={option}
                      className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-3 py-1.5 text-sm text-zinc-700"
                    >
                      <CheckCircle2Icon className="h-3.5 w-3.5 text-[var(--tenant-accent-text)]" />
                      {option}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm text-zinc-500">
                    {vehicle.brand} {vehicle.model} {vehicle.version}
                  </p>
                  <h1 className="mt-1 text-2xl font-semibold leading-tight text-zinc-950">
                    {vehicle.title}
                  </h1>
                </div>
                {isReserved && (
                  <span className="shrink-0 rounded-md bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                    Reservado
                  </span>
                )}
              </div>

              <div className="mt-5 border-y border-zinc-200 py-5">
                {hasPromo && (
                  <p className="text-sm text-zinc-400 line-through">
                    {formatBrl(vehicle.price)}
                  </p>
                )}
                <p className="text-4xl font-semibold text-[var(--tenant-accent-text)]">
                  {formatBrl(displayPrice)}
                </p>
                <p className="mt-2 text-sm text-zinc-500">
                  Atendimento direto com {tenant.businessName}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Spec
                  icon={<CalendarIcon className="h-4 w-4" />}
                  label="Ano"
                  value={`${vehicle.yearManufacture}/${vehicle.yearModel}`}
                />
                <Spec
                  icon={<GaugeIcon className="h-4 w-4" />}
                  label="Uso"
                  value={formatMileage(vehicle.usageValue, vehicle.usageUnitType)}
                />
                <Spec
                  icon={<FuelIcon className="h-4 w-4" />}
                  label="Combustivel"
                  value={FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}
                />
                <Spec
                  icon={<SettingsIcon className="h-4 w-4" />}
                  label="Cambio"
                  value={
                    TRANSMISSION_LABELS[vehicle.transmissionType] ??
                    vehicle.transmissionType
                  }
                />
                <Spec
                  icon={<PaletteIcon className="h-4 w-4" />}
                  label="Cor"
                  value={vehicle.color}
                />
                {vehicle.armored ? (
                  <Spec
                    icon={<BadgeCheckIcon className="h-4 w-4" />}
                    label="Blindado"
                    value="Sim"
                  />
                ) : (
                  <Spec
                    icon={<CarFrontIcon className="h-4 w-4" />}
                    label="Status"
                    value={isReserved ? 'Reservado' : 'Disponivel'}
                  />
                )}
              </div>

              {children && (
                <div className="mt-5 flex flex-col gap-3 border-t border-zinc-200 pt-5">
                  {children}
                </div>
              )}
            </div>

            <div className="mt-4 rounded-lg border border-zinc-200 bg-white p-5 text-sm text-zinc-600">
              <p className="font-semibold text-zinc-950">{tenant.businessName}</p>
              {location && <p className="mt-1">{location}</p>}
              <p className="mt-3">
                Consulte disponibilidade, condicoes e detalhes antes de visitar
                a loja.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function Spec({
  icon,
  label,
  value,
}: {
  icon: ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
      <p className="flex items-center gap-1.5 text-xs text-zinc-500">
        <span className="text-[var(--tenant-accent-text)]">{icon}</span>
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-zinc-950">{value}</p>
    </div>
  )
}
