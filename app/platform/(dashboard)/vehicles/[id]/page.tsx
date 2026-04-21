import { notFound } from 'next/navigation'
import { getVehicle } from '../actions'
import { getSavedPostTexts } from '../actions-ai'
import { getTenant } from '@/lib/auth/get-tenant'
import Button from '@/app/components/button'
import VehicleDetailClient from './detail-client'
import AiActionsClient from './ai-actions-client'
import PhotoManager from './photo-manager'
import { ExternalLinkIcon, SparklesIcon } from 'lucide-react'
import { buildStorefrontUrl } from '@/lib/tenant/url-builder'

type Props = {
  params: Promise<{ id: string }>
}

const FUEL_LABELS: Record<string, string> = {
  flex: 'Flex',
  gasoline: 'Gasolina',
  ethanol: 'Etanol',
  diesel: 'Diesel',
  electric: 'Elétrico',
  hybrid: 'Híbrido',
  gas_ngv: 'GNV',
}

const TRANSMISSION_LABELS: Record<string, string> = {
  manual: 'Manual',
  automatic: 'Automático',
  automated: 'Automatizado',
  cvt: 'CVT',
  other: 'Outro',
}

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

function capitalize(s?: string | null): string {
  if (!s) return '-'
  return s.replace(/\b\w/g, (c) => c.toUpperCase())
}

export default async function VehicleDetailPage({ params }: Props) {
  const { id } = await params
  const vehicle = await getVehicle(id)

  if (!vehicle) notFound()

  const [photos, savedTexts, { tenant }] = await Promise.all([
    Promise.resolve((vehicle.photos as string[]) ?? []),
    getSavedPostTexts(id),
    getTenant(),
  ])

  const publicUrl = buildStorefrontUrl({
    customDomain: null,
    slug: tenant.slug,
    pathname: `/veiculo/${vehicle.slug}`,
  })
  const details = (vehicle.details as string[]) ?? []
  const options = (vehicle.options as string[]) ?? []
  const badge = STATUS_BADGE[vehicle.status] ?? STATUS_BADGE.hidden

  return (
    <div className="flex w-full flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold">{vehicle.title}</h1>
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${badge.className}`}
          >
            {badge.label}
          </span>
          {vehicle.featured && (
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
              <SparklesIcon className="h-3 w-3" />
              Destaque
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-sm text-white/70 hover:text-white hover:border-white/20 transition-colors"
          >
            <ExternalLinkIcon className="w-3.5 h-3.5" />
            Ver pagina
          </a>
          <Button href={`/vehicles/${id}/qr`} variant="outline" size="sm">
            QR Code
          </Button>
          <Button href={`/vehicles/${id}/edit`} variant="outline" size="sm">
            Editar
          </Button>
          <VehicleDetailClient vehicleId={id} currentStatus={vehicle.status} />
        </div>
      </div>

      {/* Photos */}
      <PhotoManager vehicleId={id} initialPhotos={photos} />

      {/* Details grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <InfoField label="Marca" value={capitalize(vehicle.brand)} />
        <InfoField label="Modelo" value={capitalize(vehicle.model)} />
        <InfoField label="Versão" value={capitalize(vehicle.version)} />
        <InfoField
          label="Ano"
          value={`${vehicle.yearManufacture}/${vehicle.yearModel}`}
        />
        <InfoField label="Placa" value={vehicle.licensePlate?.toUpperCase()} />
        <InfoField label="Preço" value={formatBrl(vehicle.price)} />
        {vehicle.promotionalPrice && (
          <InfoField
            label="Preço com desconto"
            value={formatBrl(vehicle.promotionalPrice)}
          />
        )}
        <InfoField
          label="Quilometragem"
          value={`${vehicle.usageValue?.toLocaleString('pt-BR')} km`}
        />
        <InfoField label="Cor" value={capitalize(vehicle.color)} />
        <InfoField
          label="Combustível"
          value={FUEL_LABELS[vehicle.fuelType] || vehicle.fuelType}
        />
        <InfoField
          label="Câmbio"
          value={
            TRANSMISSION_LABELS[vehicle.transmissionType] ||
            vehicle.transmissionType
          }
        />
        <InfoField label="Blindado" value={vehicle.armored ? 'Sim' : 'Não'} />
        <InfoField label="Destaque" value={vehicle.featured ? 'Sim' : 'Não'} />
        {vehicle.vin && <InfoField label="Chassi" value={vehicle.vin} />}
        {vehicle.fipeCode && (
          <InfoField label="FIPE" value={vehicle.fipeCode} />
        )}
      </div>

      {/* Details tags */}
      {details.length > 0 && (
        <div>
          <h3 className="text-sm text-white/40 mb-2">Detalhes</h3>
          <div className="flex flex-wrap gap-2">
            {details.map((d) => (
              <span
                key={d}
                className="text-xs bg-white/10 px-2 py-1 rounded-full"
              >
                {d}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Options tags */}
      {options.length > 0 && (
        <div>
          <h3 className="text-sm text-white/40 mb-2">Opcionais</h3>
          <div className="flex flex-wrap gap-2">
            {options.map((o) => (
              <span
                key={o}
                className="text-xs bg-white/10 px-2 py-1 rounded-full"
              >
                {o}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* AI Description + Post Template */}
      <AiActionsClient
        vehicleId={id}
        currentDescription={vehicle.aiDescription}
        savedTexts={savedTexts.map((t) => ({
          id: t.id,
          platform: t.platform,
          text: t.text,
          createdAt: t.createdAt,
        }))}
      />
    </div>
  )
}

function InfoField({
  label,
  value,
}: {
  label: string
  value?: string | null
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-white/40">{label}</span>
      <span className="text-sm">{value || '-'}</span>
    </div>
  )
}
