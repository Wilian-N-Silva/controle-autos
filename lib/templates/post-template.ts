import type { Vehicle } from '@/types'

const DEFAULT_TEMPLATE = `{marca} {modelo} {versao} {ano}
{km} km | {combustivel} | {cambio}
{preco}

{descricao}

{link}`

const VARIABLE_MAP: Record<string, (v: Vehicle, shortLinkBase?: string) => string> = {
  marca: (v) => v.brand,
  modelo: (v) => v.model,
  versao: (v) => v.version,
  ano: (v) => `${v.yearManufacture}/${v.yearModel}`,
  cor: (v) => v.color,
  combustivel: (v) => formatFuel(v.fuelType),
  cambio: (v) => formatTransmission(v.transmissionType),
  km: (v) =>
    v.usageValue != null
      ? `${v.usageValue.toLocaleString('pt-BR')} ${v.usageUnitType}`
      : '',
  preco: (v) =>
    v.price
      ? Number(v.price).toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        })
      : '',
  opcionais: (v) =>
    Array.isArray(v.options) ? (v.options as string[]).join(', ') : '',
  descricao: (v) => v.aiDescription ?? '',
  link: (v, base) => (base ? `${base}/v/${v.shortCode}` : ''),
}

export function renderPostTemplate(
  vehicle: Vehicle,
  template?: string | null,
  shortLinkBase?: string,
): string {
  const tpl = template || DEFAULT_TEMPLATE

  return tpl.replace(/\{(\w+)\}/g, (match, key: string) => {
    const resolver = VARIABLE_MAP[key]
    return resolver ? resolver(vehicle, shortLinkBase) : match
  }).trim()
}

function formatFuel(fuel: string): string {
  const map: Record<string, string> = {
    gasoline: 'Gasolina',
    ethanol: 'Etanol',
    flex: 'Flex',
    diesel: 'Diesel',
    electric: 'Elétrico',
    hybrid: 'Híbrido',
    gas_ngv: 'GNV',
  }
  return map[fuel] ?? fuel
}

function formatTransmission(t: string): string {
  const map: Record<string, string> = {
    manual: 'Manual',
    automatic: 'Automático',
    automated: 'Automatizado',
    cvt: 'CVT',
    other: 'Outro',
  }
  return map[t] ?? t
}
