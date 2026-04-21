export const FUEL_LABELS: Record<string, string> = {
  gasoline: 'Gasolina',
  ethanol: 'Etanol',
  flex: 'Flex',
  diesel: 'Diesel',
  electric: 'El\u00e9trico',
  hybrid: 'H\u00edbrido',
  gas_ngv: 'GNV',
}

export const TRANSMISSION_LABELS: Record<string, string> = {
  manual: 'Manual',
  automatic: 'Autom\u00e1tico',
  automated: 'Automatizado',
  cvt: 'CVT',
  other: 'Outro',
}

export function formatBrl(value: string | number | null | undefined): string {
  const num = typeof value === 'number' ? value : parseFloat(value ?? '')
  if (Number.isNaN(num)) return '-'
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function formatMileage(value: number, unit = 'km'): string {
  return `${value.toLocaleString('pt-BR')} ${unit}`
}

export function formatStorefrontLocation(
  city?: string | null,
  state?: string | null,
): string {
  return [city, state].filter(Boolean).join('/')
}

export function cleanBrazilPhone(phone: string): string {
  return phone.replace(/\D/g, '')
}

export function formatShortPhone(phone: string): string {
  const digits = cleanBrazilPhone(phone)
  if (digits.length < 10) return phone

  const local = digits.length > 11 && digits.startsWith('55')
    ? digits.slice(2)
    : digits

  if (local.length <= 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`
  }

  return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7, 11)}`
}
