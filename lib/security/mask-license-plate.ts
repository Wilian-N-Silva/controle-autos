/**
 * Masks a Brazilian license plate for public surfaces (LGPD compliance).
 * Keeps only the last character visible. `ABC1D34` → `******4`.
 * Use in any public-facing output (XML feed, storefront, QR share pages).
 * Internal admin/dashboard surfaces should render the plate unmasked.
 */
export function maskLicensePlate(plate: string | null | undefined): string {
  if (!plate) return ''
  const trimmed = plate.trim()
  if (trimmed.length <= 1) return trimmed
  return '*'.repeat(trimmed.length - 1) + trimmed.slice(-1)
}
