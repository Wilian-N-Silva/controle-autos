const DEFAULT_PRIMARY = '#2563eb'
const WHITE = '#ffffff'
const DARK_TEXT = '#0f1729'
const BLACK = '#000000'

type Rgb = {
  r: number
  g: number
  b: number
}

function normalizeHexColor(value: string | null | undefined): string {
  const input = value?.trim()
  if (!input) return DEFAULT_PRIMARY

  const match = input.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!match) return DEFAULT_PRIMARY

  const raw = match[1]
  if (raw.length === 3) {
    return `#${raw
      .split('')
      .map((char) => `${char}${char}`)
      .join('')}`.toLowerCase()
  }

  return `#${raw}`.toLowerCase()
}

function hexToRgb(hex: string): Rgb {
  const normalized = normalizeHexColor(hex).slice(1)
  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  }
}

function toHex(value: number): string {
  return Math.round(Math.max(0, Math.min(255, value)))
    .toString(16)
    .padStart(2, '0')
}

function rgbToHex({ r, g, b }: Rgb): string {
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function mix(color: string, target: string, amount: number): string {
  const source = hexToRgb(color)
  const destination = hexToRgb(target)
  return rgbToHex({
    r: source.r + (destination.r - source.r) * amount,
    g: source.g + (destination.g - source.g) * amount,
    b: source.b + (destination.b - source.b) * amount,
  })
}

function channelLuminance(value: number): number {
  const channel = value / 255
  return channel <= 0.03928
    ? channel / 12.92
    : Math.pow((channel + 0.055) / 1.055, 2.4)
}

function luminance(color: string): number {
  const { r, g, b } = hexToRgb(color)
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  )
}

function contrastRatio(first: string, second: string): number {
  const a = luminance(first)
  const b = luminance(second)
  const lighter = Math.max(a, b)
  const darker = Math.min(a, b)
  return (lighter + 0.05) / (darker + 0.05)
}

function readableTextOn(background: string): string {
  return contrastRatio(background, DARK_TEXT) >= contrastRatio(background, WHITE)
    ? DARK_TEXT
    : WHITE
}

function readableAccentOnWhite(primary: string): string {
  let candidate = primary

  for (let step = 0; step < 12; step += 1) {
    if (contrastRatio(candidate, WHITE) >= 4.5) return candidate
    candidate = mix(candidate, BLACK, 0.12)
  }

  return DARK_TEXT
}

export function getStorefrontTheme(primaryColor: string | null | undefined) {
  const primary = normalizeHexColor(primaryColor)
  const primaryIsDark = luminance(primary) < 0.22
  const primaryHover = primaryIsDark
    ? mix(primary, WHITE, 0.16)
    : mix(primary, BLACK, 0.14)
  const { r, g, b } = hexToRgb(primary)

  return {
    primary,
    primaryHover,
    onPrimary: readableTextOn(primary),
    onPrimaryHover: readableTextOn(primaryHover),
    primarySoft: mix(primary, WHITE, 0.9),
    primarySoftStrong: mix(primary, WHITE, 0.78),
    primaryBorder: mix(primary, WHITE, 0.58),
    accentText: readableAccentOnWhite(primary),
    primaryRgb: `${r} ${g} ${b}`,
  }
}

export function buildStorefrontThemeStyle(
  primaryColor: string | null | undefined,
): Record<string, string> {
  const theme = getStorefrontTheme(primaryColor)

  return {
    '--tenant-primary': theme.primary,
    '--tenant-primary-hover': theme.primaryHover,
    '--tenant-on-primary': theme.onPrimary,
    '--tenant-on-primary-hover': theme.onPrimaryHover,
    '--tenant-primary-soft': theme.primarySoft,
    '--tenant-primary-soft-strong': theme.primarySoftStrong,
    '--tenant-primary-border': theme.primaryBorder,
    '--tenant-accent-text': theme.accentText,
    '--tenant-primary-rgb': theme.primaryRgb,
  }
}
