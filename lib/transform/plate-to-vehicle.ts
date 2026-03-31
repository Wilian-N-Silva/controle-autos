// lib/transform/plate-to-vehicle.ts
import type { PlateApiResponse, FipeDado } from '@/types/plate-api'
import type { VehicleInsert } from '@/types/vehicles'

export type PlateTransformResult = {
  vehicle: Partial<VehicleInsert> & { logoUrl?: string }
  missingFields: string[]
  isImported: boolean
}

// Fields the user MUST fill before the vehicle can be saved
const REQUIRED_VEHICLE_FIELDS = [
  'brand',
  'model',
  'version',
  'yearManufacture',
  'yearModel',
  'color',
  'fuelType',
  'transmissionType',
  'licensePlate',
  'type',
  'bodyType',
  'usageValue',
  'price',
  'title',
  'slug',
] as const

/**
 * Transforms an apiplacas response into a partial VehicleInsert.
 * Handles missing data gracefully — never throws on incomplete payloads.
 * Returns the partial vehicle AND a list of required fields that are still missing.
 */
export function plateResponseToVehicle(
  data: PlateApiResponse,
): PlateTransformResult {
  const bestFipe = getBestFipe(data)
  const fuelRaw = getExtraField(data, 'combustivel') || bestFipe?.combustivel

  const vehicle: Partial<VehicleInsert> & { logoUrl?: string } = {
    // Identity — uppercase keys may be absent (e.g. Mercedes imports)
    brand: (data.MARCA || data.marca)?.toLowerCase() || undefined,
    model: (data.MODELO || data.modelo)?.toLowerCase() || undefined,
    version: data.VERSAO || extractVersion(data) || undefined,

    // Year — API returns string or number inconsistently
    yearManufacture: toInt(data.ano) || undefined,
    yearModel: toInt(data.anoModelo) || undefined,

    // Appearance
    color: data.cor?.toLowerCase() || undefined,

    // FIPE — may be entirely absent
    ...(bestFipe && {
      fipeCode: bestFipe.codigo_fipe,
      fipePriceRegister: parseBrlPrice(bestFipe.texto_valor),
    }),

    // Fuel — from extra or FIPE fallback
    ...(fuelRaw && { fuelType: normalizeFuel(fuelRaw) }),

    // Plate & VIN
    licensePlate: data.placa,
    vin: getExtraField(data, 'chassi') || data.chassi || undefined,

    // Brand logo from API (not stored in vehicles, used by UI only)
    logoUrl: data.logo || undefined,
  }

  // Remove undefined values so Partial<> is clean
  const cleaned = Object.fromEntries(
    Object.entries(vehicle).filter(([, v]) => v !== undefined),
  ) as typeof vehicle

  // Detect which required fields are still missing
  const missingFields = REQUIRED_VEHICLE_FIELDS.filter(
    (field) => !(field in cleaned) || cleaned[field as keyof typeof cleaned] == null,
  )

  // Detect imported vehicles: no uppercase MARCA, or nacionalidade indicates import,
  // or marcamodelo (lowercase) present without MARCA
  const isImported = detectImported(data)

  return { vehicle: cleaned, missingFields, isImported }
}

// --- Helpers ---

function detectImported(data: PlateApiResponse): boolean {
  // Imported vehicles often have lowercase keys instead of uppercase,
  // origin field indicating import, or nacionalidade in extra
  if (data.origem?.toLowerCase() === 'importado') return true
  const nacionalidade = getExtraField(data, 'nacionalidade')
  if (nacionalidade && !nacionalidade.toLowerCase().includes('nacional')) return true
  // No uppercase MARCA but has lowercase marca/marcamodelo — common import pattern
  if (!data.MARCA && (data.marca || data.marcamodelo)) return true
  return false
}

function getBestFipe(data: PlateApiResponse): FipeDado | null {
  if (!data.fipe || !('dados' in data.fipe) || !Array.isArray(data.fipe.dados) || data.fipe.dados.length === 0) {
    return null
  }
  return data.fipe.dados.reduce((best, current) =>
    current.score > best.score ? current : best,
  )
}

function getExtraField(data: PlateApiResponse, field: string): string | undefined {
  if (!data.extra || Object.keys(data.extra).length === 0) return undefined
  const value = (data.extra as Record<string, string>)[field]
  return value || undefined
}

/** Attempt to extract version from marcaModelo (e.g. "I/M.BENZ C200 AMG LINE") */
function extractVersion(data: PlateApiResponse): string | undefined {
  const marcaModelo = data.marcaModelo || data.marcamodelo
  if (!marcaModelo) return undefined
  // Format: "BRAND/MODEL VERSION" → extract everything after the brand
  const model = data.MODELO || data.modelo
  if (model && marcaModelo.toUpperCase().includes(model.toUpperCase())) {
    const afterModel = marcaModelo
      .toUpperCase()
      .split(model.toUpperCase())[1]
      ?.trim()
    if (afterModel) return afterModel.toLowerCase()
  }
  return undefined
}

function toInt(value: string | number | undefined): number | undefined {
  if (value == null) return undefined
  const n = typeof value === 'number' ? value : parseInt(value, 10)
  return isNaN(n) ? undefined : n
}

/** Parse "R$ 54.632,00" → "54632.00" */
function parseBrlPrice(text: string): string {
  return text
    .replace('R$ ', '')
    .replace(/\./g, '')
    .replace(',', '.')
}

function normalizeFuel(raw: string): VehicleInsert['fuelType'] {
  const lower = raw.toLowerCase()
  const map: Record<string, VehicleInsert['fuelType']> = {
    gasolina: 'gasoline',
    'álcool': 'ethanol',
    alcool: 'ethanol',
    flex: 'flex',
    diesel: 'diesel',
    'elétrico': 'electric',
    eletrico: 'electric',
    'híbrido': 'hybrid',
    hibrido: 'hybrid',
    'gás natural': 'gas_ngv',
    gas: 'gas_ngv',
  }

  // Exact match
  if (map[lower]) return map[lower]

  // Partial match — "Alcool / Gasolina" → flex
  if (lower.includes('alcool') && lower.includes('gasolina')) return 'flex'
  if (lower.includes('álcool') && lower.includes('gasolina')) return 'flex'

  // Keyword fallback
  for (const [keyword, fuel] of Object.entries(map)) {
    if (lower.includes(keyword)) return fuel
  }

  return 'flex'
}
