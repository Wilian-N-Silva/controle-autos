export function formatBrl(value: string | null | undefined): string {
  if (!value) return '-'
  const num = parseFloat(value)
  if (isNaN(num)) return '-'
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function formatKm(value: number | null | undefined): string {
  if (value == null) return '-'
  return `${value.toLocaleString('pt-BR')} km`
}

export function capitalize(s?: string | null): string {
  if (!s) return '-'
  return s.replace(/\b\w/g, (c) => c.toUpperCase())
}

export function buildShortLinkUrl(shortCode: string): string {
  const shortDomain = process.env.NEXT_PUBLIC_SHORT_DOMAIN
  if (shortDomain) {
    const protocol = shortDomain.includes('localhost') ? 'http' : 'https'
    return `${protocol}://${shortDomain}/${shortCode}`
  }
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  return `${protocol}://${rootDomain}/v/${shortCode}`
}
