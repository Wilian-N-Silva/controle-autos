import Button from '@/app/components/button'
import type { VehicleInsert, VehicleStatus } from '@/types'
import { useState, useTransition } from 'react'
import { createVehicle, updateVehicle } from '../../actions'
import { CheckCircleIcon, AlertTriangleIcon, XCircleIcon } from 'lucide-react'

type StepReviewProps = {
  onBack: () => void
  goToStep: (step: number) => void
  initialData?: Partial<VehicleInsert> | null
  mode: 'create' | 'edit'
  vehicleId?: string
}

const STATUS_OPTIONS: { value: VehicleStatus; label: string; description: string }[] = [
  { value: 'available', label: 'Publicar', description: 'Visível no site' },
  { value: 'hidden', label: 'Rascunho', description: 'Salvar sem publicar' },
  { value: 'reserved', label: 'Reservado', description: 'Visível com badge' },
]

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

function formatBrl(value?: string | null): string {
  if (!value) return '-'
  const num = parseFloat(value)
  if (isNaN(num)) return '-'
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function capitalize(s?: string): string {
  if (!s) return '-'
  return s.replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function StepReview({
  onBack,
  goToStep,
  initialData,
  mode,
  vehicleId,
}: StepReviewProps) {
  const data = initialData ?? {}
  const [status, setStatus] = useState<VehicleStatus>(
    (data.status as VehicleStatus) || 'available',
  )
  const [featured, setFeatured] = useState<boolean>(data.featured ?? false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const photos = (data.photos as string[]) ?? []
  const details = (data.details as string[]) ?? []
  const options = (data.options as string[]) ?? []

  // Completeness checks
  const hasPhotos = photos.length > 0
  const hasDescription = !!data.aiDescription
  const hasRequiredFields =
    data.brand &&
    data.model &&
    data.version &&
    data.yearManufacture &&
    data.yearModel &&
    data.type &&
    data.bodyType &&
    data.licensePlate &&
    data.price &&
    data.color &&
    data.fuelType &&
    data.transmissionType

  function handleSubmit() {
    if (!hasRequiredFields) {
      setError('Preencha todos os campos obrigatórios antes de publicar.')
      return
    }

    setError(null)
    startTransition(async () => {
      try {
        const vehicleData = { ...data, status, featured }
        if (mode === 'edit' && vehicleId) {
          await updateVehicle(vehicleId, vehicleData)
        } else {
          await createVehicle(vehicleData)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao salvar veículo')
      }
    })
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto">
      <h2 className="text-lg font-medium">Revisão e publicação</h2>

      {/* Identity Section */}
      <ReviewSection
        title="Identificação"
        onEdit={() => goToStep(0)}
        status={data.brand && data.model ? 'complete' : 'error'}
      >
        <div className="grid grid-cols-2 gap-2 text-sm">
          <Field label="Marca" value={capitalize(data.brand)} />
          <Field label="Modelo" value={capitalize(data.model)} />
          <Field label="Versão" value={capitalize(data.version)} />
          <Field
            label="Ano"
            value={
              data.yearManufacture && data.yearModel
                ? `${data.yearManufacture}/${data.yearModel}`
                : '-'
            }
          />
          <Field label="Placa" value={data.licensePlate?.toUpperCase()} />
          <Field label="Tipo" value={data.type} />
          <Field label="Carroceria" value={data.bodyType} />
        </div>
      </ReviewSection>

      {/* Commercial Section */}
      <ReviewSection
        title="Detalhes comerciais"
        onEdit={() => goToStep(1)}
        status={data.price && data.color ? 'complete' : 'error'}
      >
        <div className="grid grid-cols-2 gap-2 text-sm">
          <Field label="Preço" value={formatBrl(data.price)} />
          <Field
            label="Preço com desconto"
            value={formatBrl(data.promotionalPrice)}
          />
          <Field
            label="Quilometragem"
            value={
              data.usageValue != null
                ? `${data.usageValue.toLocaleString('pt-BR')} km`
                : '-'
            }
          />
          <Field label="Cor" value={capitalize(data.color)} />
          <Field
            label="Combustível"
            value={data.fuelType ? FUEL_LABELS[data.fuelType] || data.fuelType : '-'}
          />
          <Field
            label="Câmbio"
            value={
              data.transmissionType
                ? TRANSMISSION_LABELS[data.transmissionType] || data.transmissionType
                : '-'
            }
          />
          <Field label="Blindado" value={data.armored ? 'Sim' : 'Não'} />
          <Field label="Destaque" value={featured ? 'Sim' : 'Não'} />
        </div>
        {details.length > 0 && (
          <div className="mt-2">
            <span className="text-xs text-white/40">Detalhes: </span>
            <span className="text-xs text-white/70">
              {details.join(' · ')}
            </span>
          </div>
        )}
      </ReviewSection>

      {/* Options Section */}
      <ReviewSection
        title="Opcionais e descrição"
        onEdit={() => goToStep(2)}
        status="complete"
      >
        {options.length > 0 ? (
          <p className="text-sm text-white/70">{options.join(' · ')}</p>
        ) : (
          <p className="text-sm text-white/40">Nenhum opcional selecionado</p>
        )}
        {hasDescription ? (
          <p className="text-sm text-white/70 mt-2 line-clamp-3">
            {data.aiDescription}
          </p>
        ) : (
          <p className="text-sm text-yellow-400/70 mt-2">
            Sem descrição (recomendado)
          </p>
        )}
      </ReviewSection>

      {/* Photos Section */}
      <ReviewSection
        title="Fotos"
        onEdit={() => goToStep(3)}
        status={hasPhotos ? 'complete' : 'warning'}
      >
        {hasPhotos ? (
          <div className="flex gap-2 overflow-x-auto">
            {photos.slice(0, 5).map((url, i) => (
              <img
                key={url}
                src={url}
                alt={`Foto ${i + 1}`}
                className="w-16 h-16 rounded-md object-cover flex-shrink-0"
              />
            ))}
            {photos.length > 5 && (
              <div className="w-16 h-16 rounded-md bg-white/5 flex items-center justify-center text-sm text-white/40 flex-shrink-0">
                +{photos.length - 5}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-yellow-400/70">
            Sem fotos (recomendado adicionar)
          </p>
        )}
      </ReviewSection>

      {/* Status Selection */}
      <div className="flex flex-col gap-2">
        <label className="text-sm text-white/60">Status inicial</label>
        <div className="flex gap-3">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatus(opt.value)}
              className={`flex-1 rounded-lg border px-4 py-3 text-left transition-colors ${
                status === opt.value
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-white/10 bg-white/5 hover:border-white/20'
              }`}
            >
              <p className="text-sm font-medium">{opt.label}</p>
              <p className="text-xs text-white/40">{opt.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Featured toggle */}
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/10 bg-white/5 p-4">
        <input
          type="checkbox"
          checked={featured}
          onChange={(event) => setFeatured(event.target.checked)}
          className="mt-1 h-4 w-4 rounded border-white/20 bg-white/5 accent-blue-600"
        />
        <span>
          <span className="block text-sm font-medium">Destacar na vitrine</span>
          <span className="mt-1 block text-xs text-white/40">
            O veiculo aparece primeiro no estoque e recebe o selo Destaque.
          </span>
        </span>
      </label>

      {/* Short link placeholder */}
      <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-center text-sm text-white/30">
        Link curto e QR Code disponíveis após publicação
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="flex flex-row gap-4 justify-center">
        <Button variant="ghost" onClick={onBack}>
          Voltar
        </Button>
        <Button onClick={handleSubmit} loading={isPending}>
          {mode === 'edit' ? 'Salvar alterações' : 'Publicar veículo'}
        </Button>
      </div>
    </div>
  )
}

function ReviewSection({
  title,
  onEdit,
  status,
  children,
}: {
  title: string
  onEdit: () => void
  status: 'complete' | 'warning' | 'error'
  children: React.ReactNode
}) {
  const icons = {
    complete: <CheckCircleIcon className="w-5 h-5 text-green-400" />,
    warning: <AlertTriangleIcon className="w-5 h-5 text-yellow-400" />,
    error: <XCircleIcon className="w-5 h-5 text-red-400" />,
  }

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {icons[status]}
          <h3 className="font-medium">{title}</h3>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
        >
          Editar
        </button>
      </div>
      {children}
    </div>
  )
}

function Field({
  label,
  value,
}: {
  label: string
  value?: string | null
}) {
  return (
    <div>
      <span className="text-white/40">{label}: </span>
      <span className="text-white/80">{value || '-'}</span>
    </div>
  )
}
