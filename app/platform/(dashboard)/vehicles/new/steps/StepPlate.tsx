import { useState } from 'react'
import { type PlateTransformResult } from '@/lib/transform/plate-to-vehicle'
import { lookupPlate } from '../../actions-plate'
import { z } from 'zod'
import LicensePlate from '../licensePlate'
import VehicleConfirmationCard from '../vehicleConfirmationCard'
import Button from '@/app/components/button'
import type { VehicleInsert } from '@/types'

const plateSchema = z
  .string()
  .min(1, 'Digite a placa')
  .transform((val) => val.toUpperCase().replace(/[^A-Z0-9]/g, ''))
  .pipe(
    z
      .string()
      .regex(
        /^[A-Z]{3}[0-9]{4}$|^[A-Z]{3}[0-9][A-Z][0-9]{2}$/,
        'Placa inválida',
      ),
  )

const VEHICLE_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'car', label: 'Carro' },
  { value: 'motorcycle', label: 'Moto' },
  { value: 'truck', label: 'Caminhão' },
  { value: 'nautical', label: 'Náutico' },
  { value: 'machinery', label: 'Maquinário' },
]

const BODY_TYPE_OPTIONS: Record<string, { value: string; label: string }[]> = {
  car: [
    { value: 'hatchback', label: 'Hatchback' },
    { value: 'sedan', label: 'Sedan' },
    { value: 'suv', label: 'SUV' },
    { value: 'pickup', label: 'Pickup' },
    { value: 'coupe', label: 'Coupé' },
    { value: 'convertible', label: 'Conversível' },
    { value: 'wagon', label: 'Perua' },
    { value: 'minivan', label: 'Minivan' },
    { value: 'van', label: 'Van' },
    { value: 'buggy', label: 'Buggy' },
  ],
  motorcycle: [
    { value: 'street', label: 'Street' },
    { value: 'scooter', label: 'Scooter' },
    { value: 'sport', label: 'Sport' },
    { value: 'touring', label: 'Touring' },
    { value: 'trail', label: 'Trail' },
    { value: 'custom', label: 'Custom' },
    { value: 'quad', label: 'Quadriciclo' },
    { value: 'trike', label: 'Trike' },
    { value: 'moped', label: 'Ciclomotor' },
  ],
  nautical: [
    { value: 'jetski', label: 'Jet Ski' },
    { value: 'speedboat', label: 'Lancha' },
    { value: 'boat', label: 'Barco' },
    { value: 'sailboat', label: 'Veleiro' },
  ],
  truck: [
    { value: 'truck_light', label: 'Caminhão leve' },
    { value: 'truck_heavy', label: 'Caminhão pesado' },
    { value: 'bus', label: 'Ônibus' },
  ],
  machinery: [
    { value: 'machinery', label: 'Maquinário' },
    { value: 'other', label: 'Outro' },
  ],
}

type StepPlateProps = {
  onUpdate: (fields: Partial<VehicleInsert>, missingFields: string[]) => void
  onNext: () => void
  initialData?: Partial<VehicleInsert> | null
}

type Mode = 'initial' | 'plate-result' | 'manual'

// Fields in this step's form that can be auto-filled by the API
const API_FILLABLE_FIELDS = [
  'brand',
  'model',
  'version',
  'yearManufacture',
  'yearModel',
  'type',
  'bodyType',
] as const

export default function StepPlate({
  onUpdate,
  onNext,
  initialData,
}: StepPlateProps) {
  const hasInitialData =
    initialData != null && Object.keys(initialData).length > 0

  const [mode, setMode] = useState<Mode>(
    hasInitialData ? 'plate-result' : 'initial',
  )
  const [plate, setPlate] = useState(initialData?.licensePlate ?? '')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [apiData, setApiData] = useState<PlateTransformResult | null>(
    hasInitialData ? { vehicle: initialData, missingFields: [], isImported: false } : null,
  )

  // Track which fields were filled by the API (vs manual)
  const [apiFilledFields, setApiFilledFields] = useState<Set<string>>(
    new Set(),
  )

  // Form fields (Step 1 — vehicle identification)
  const [brand, setBrand] = useState(initialData?.brand ?? '')
  const [model, setModel] = useState(initialData?.model ?? '')
  const [version, setVersion] = useState(initialData?.version ?? '')
  const [yearManufacture, setYearManufacture] = useState(
    initialData?.yearManufacture?.toString() ?? '',
  )
  const [yearModel, setYearModel] = useState(
    initialData?.yearModel?.toString() ?? '',
  )
  const [vehicleType, setVehicleType] = useState<string>(
    initialData?.type ?? '',
  )
  const [bodyType, setBodyType] = useState<string>(
    initialData?.bodyType ?? '',
  )
  const [manualPlate, setManualPlate] = useState(
    initialData?.licensePlate ?? '',
  )

  async function handleSearch() {
    const result = plateSchema.safeParse(plate)

    if (!result.success) {
      setError(result.error.issues[0].message)
      return
    }

    setError(null)
    setLoading(true)

    try {
      const lookupResult = await lookupPlate(result.data)

      if (!lookupResult.ok) {
        setError(lookupResult.error)
        return
      }

      const transformed = lookupResult.data
      setApiData(transformed)

      // Track which fields the API filled
      const filled = new Set<string>()
      const v = transformed.vehicle
      for (const field of API_FILLABLE_FIELDS) {
        if (v[field] != null && v[field] !== '') {
          filled.add(field)
        }
      }
      setApiFilledFields(filled)

      // Pre-fill form fields from API data
      setBrand(v.brand ?? '')
      setModel(v.model ?? '')
      setVersion(v.version ?? '')
      setYearManufacture(v.yearManufacture?.toString() ?? '')
      setYearModel(v.yearModel?.toString() ?? '')
      setVehicleType(v.type ?? '')
      setBodyType(v.bodyType ?? '')

      setMode('plate-result')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro na busca')
    } finally {
      setLoading(false)
    }
  }

  function handleBackToInitial() {
    setMode('initial')
    setApiData(null)
    setApiFilledFields(new Set())
    setError(null)
  }

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  function validate(): boolean {
    const errors: Record<string, string> = {}
    const currentPlate =
      mode === 'manual'
        ? manualPlate.toUpperCase().replace(/[^A-Z0-9]/g, '')
        : plate.toUpperCase().replace(/[^A-Z0-9]/g, '')

    if (!currentPlate) errors.plate = 'Placa e obrigatoria'
    if (!brand.trim()) errors.brand = 'Marca e obrigatoria'
    if (!model.trim()) errors.model = 'Modelo e obrigatorio'
    if (!version.trim()) errors.version = 'Versao e obrigatoria'
    if (!yearManufacture || yearManufacture.length !== 4)
      errors.yearManufacture = 'Ano fabricacao invalido'
    if (!yearModel || yearModel.length !== 4)
      errors.yearModel = 'Ano modelo invalido'
    if (!vehicleType) errors.vehicleType = 'Selecione o tipo'
    if (!bodyType) errors.bodyType = 'Selecione a carroceria'

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  function handleContinue() {
    if (!validate()) return

    const currentPlate =
      mode === 'manual'
        ? manualPlate.toUpperCase().replace(/[^A-Z0-9]/g, '')
        : plate.toUpperCase().replace(/[^A-Z0-9]/g, '')

    const formData: Partial<VehicleInsert> = {
      brand: brand || undefined,
      model: model || undefined,
      version: version || undefined,
      yearManufacture: yearManufacture
        ? parseInt(yearManufacture, 10)
        : undefined,
      yearModel: yearModel ? parseInt(yearModel, 10) : undefined,
      type: (vehicleType || undefined) as VehicleInsert['type'],
      bodyType: (bodyType || undefined) as VehicleInsert['bodyType'],
      licensePlate: currentPlate || undefined,
    }

    // Merge API extras (color, fuelType, fipeCode, etc.) that aren't in this form
    const mergedData =
      mode === 'plate-result' && apiData
        ? { ...apiData.vehicle, ...formData }
        : formData

    onUpdate(mergedData, [])
    onNext()
  }

  const labelClass = 'text-sm text-white/60'
  const bodyTypeOptions = vehicleType
    ? (BODY_TYPE_OPTIONS[vehicleType] ?? [])
    : []
  const errorClass = 'text-red-400 text-xs mt-0.5'

  // Determine if a field needs attention (missing from API, user must fill)
  const isMissing = (field: string) =>
    mode === 'plate-result' && apiData && !apiFilledFields.has(field)

  const inputClasses = (field: string) => {
    const base =
      'border rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none'
    if (fieldErrors[field]) {
      return `${base} bg-white/5 border-red-500/60 focus:border-red-500`
    }
    if (isMissing(field)) {
      return `${base} bg-amber-500/5 border-amber-500/40 focus:border-amber-500`
    }
    if (apiFilledFields.has(field)) {
      return `${base} bg-white/5 border-emerald-500/30 focus:border-blue-500`
    }
    return `${base} bg-white/5 border-white/10 focus:border-blue-500`
  }

  function renderFieldLabel(label: string, field: string) {
    return (
      <span className={labelClass}>
        {label} *
        {apiFilledFields.has(field) && (
          <span className="ml-1.5 text-[10px] text-emerald-400/70 font-medium uppercase tracking-wide">
            via placa
          </span>
        )}
        {isMissing(field) && (
          <span className="ml-1.5 text-[10px] text-amber-400/70 font-medium uppercase tracking-wide">
            preencher
          </span>
        )}
      </span>
    )
  }

  function renderIdentificationForm() {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            {renderFieldLabel('Marca', 'brand')}
            <input
              className={inputClasses('brand')}
              type="text"
              placeholder="Ex: Volkswagen"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
            {fieldErrors.brand && (
              <span className={errorClass}>{fieldErrors.brand}</span>
            )}
          </label>
          <label className="flex flex-col gap-1">
            {renderFieldLabel('Modelo', 'model')}
            <input
              className={inputClasses('model')}
              type="text"
              placeholder="Ex: Golf"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            />
            {fieldErrors.model && (
              <span className={errorClass}>{fieldErrors.model}</span>
            )}
          </label>
        </div>

        <label className="flex flex-col gap-1">
          {renderFieldLabel('Versao', 'version')}
          <input
            className={inputClasses('version')}
            type="text"
            placeholder="Ex: 1.4 TSI Highline"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
          />
          {fieldErrors.version && (
            <span className={errorClass}>{fieldErrors.version}</span>
          )}
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            {renderFieldLabel('Ano fabricacao', 'yearManufacture')}
            <input
              className={inputClasses('yearManufacture')}
              type="tel"
              placeholder="Ex: 2023"
              maxLength={4}
              value={yearManufacture}
              onChange={(e) =>
                setYearManufacture(e.target.value.replace(/\D/g, ''))
              }
            />
            {fieldErrors.yearManufacture && (
              <span className={errorClass}>{fieldErrors.yearManufacture}</span>
            )}
          </label>
          <label className="flex flex-col gap-1">
            {renderFieldLabel('Ano modelo', 'yearModel')}
            <input
              className={inputClasses('yearModel')}
              type="tel"
              placeholder="Ex: 2024"
              maxLength={4}
              value={yearModel}
              onChange={(e) =>
                setYearModel(e.target.value.replace(/\D/g, ''))
              }
            />
            {fieldErrors.yearModel && (
              <span className={errorClass}>{fieldErrors.yearModel}</span>
            )}
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            {renderFieldLabel('Tipo', 'vehicleType')}
            <select
              className={inputClasses('vehicleType')}
              value={vehicleType}
              onChange={(e) => {
                setVehicleType(e.target.value)
                setBodyType('')
              }}
            >
              <option value="" className="bg-neutral-900">
                Selecione
              </option>
              {VEHICLE_TYPE_OPTIONS.map((opt) => (
                <option
                  key={opt.value}
                  value={opt.value}
                  className="bg-neutral-900"
                >
                  {opt.label}
                </option>
              ))}
            </select>
            {fieldErrors.vehicleType && (
              <span className={errorClass}>{fieldErrors.vehicleType}</span>
            )}
          </label>
          <label className="flex flex-col gap-1">
            {renderFieldLabel('Carroceria', 'bodyType')}
            <select
              className={inputClasses('bodyType')}
              value={bodyType}
              onChange={(e) => setBodyType(e.target.value)}
              disabled={!vehicleType}
            >
              <option value="" className="bg-neutral-900">
                {vehicleType ? 'Selecione' : 'Selecione o tipo primeiro'}
              </option>
              {bodyTypeOptions.map((opt) => (
                <option
                  key={opt.value}
                  value={opt.value}
                  className="bg-neutral-900"
                >
                  {opt.label}
                </option>
              ))}
            </select>
            {fieldErrors.bodyType && (
              <span className={errorClass}>{fieldErrors.bodyType}</span>
            )}
          </label>
        </div>
      </div>
    )
  }

  const missingCount = apiData?.missingFields?.filter((f) =>
    API_FILLABLE_FIELDS.includes(f as (typeof API_FILLABLE_FIELDS)[number]),
  ).length ?? 0

  return (
    <div className="flex flex-col w-full h-full items-center justify-center gap-8">
      {/* Initial: plate input + search / manual buttons */}
      {mode === 'initial' && (
        <div className="flex flex-col w-full max-w-5xl items-center justify-center gap-4">
          <h1>Digite a placa do veiculo</h1>
          <LicensePlate value={plate} onChange={setPlate} />

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex flex-row gap-4">
            <Button variant="ghost" onClick={() => setMode('manual')}>
              Entrada manual
            </Button>
            <Button
              onClick={handleSearch}
              loading={loading}
              disabled={loading || plate.length < 7}
            >
              {loading ? 'Buscando...' : 'Buscar'}
            </Button>
          </div>
        </div>
      )}

      {/* Plate result: confirmation card + editable form (pre-filled) */}
      {mode === 'plate-result' && (
        <div className="flex flex-col gap-6 w-full max-w-2xl">
          <VehicleConfirmationCard
            data={apiData?.vehicle ?? null}
            loading={false}
            isImported={apiData?.isImported}
          />

          {apiData?.isImported && (
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 text-sm text-blue-200">
              <p className="font-medium mb-1">
                Veiculo importado detectado
              </p>
              <p className="text-blue-300/70">
                Veiculos importados costumam retornar dados incompletos.
                Confira e complete os campos sinalizados abaixo.
              </p>
            </div>
          )}

          {missingCount > 0 && !apiData?.isImported && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-sm text-amber-200">
              <p className="font-medium mb-1">
                {missingCount === 1
                  ? '1 campo nao foi encontrado pela placa'
                  : `${missingCount} campos nao foram encontrados pela placa`}
              </p>
              <p className="text-amber-300/70">
                Complete os campos sinalizados abaixo antes de continuar.
              </p>
            </div>
          )}

          {renderIdentificationForm()}

          <div className="flex flex-row gap-4 justify-center">
            <Button variant="ghost" onClick={handleBackToInitial}>
              Nova busca
            </Button>
            <Button onClick={handleContinue}>Continuar</Button>
          </div>
        </div>
      )}

      {/* Manual: plate text input + empty form */}
      {mode === 'manual' && (
        <div className="flex flex-col gap-6 w-full max-w-2xl">
          <label className="flex flex-col gap-1">
            <span className={labelClass}>Placa *</span>
            <input
              className={inputClasses('plate')}
              type="text"
              placeholder="ABC1D23"
              maxLength={7}
              value={manualPlate}
              onChange={(e) =>
                setManualPlate(
                  e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
                )
              }
            />
            {fieldErrors.plate && (
              <span className={errorClass}>{fieldErrors.plate}</span>
            )}
          </label>

          {renderIdentificationForm()}

          <div className="flex flex-row gap-4 justify-center">
            <Button variant="ghost" onClick={handleBackToInitial}>
              Voltar
            </Button>
            <Button onClick={handleContinue}>Continuar</Button>
          </div>
        </div>
      )}
    </div>
  )
}
