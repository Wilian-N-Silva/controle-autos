export type UploadKind = 'photo' | 'logo' | 'favicon'

const RASTER_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const

const FAVICON_ALLOWED_TYPES = [
  ...RASTER_ALLOWED_TYPES,
  'image/x-icon',
] as const

const SVG_LOGO_TYPE = 'image/svg+xml'
const ALLOWED_KINDS: readonly UploadKind[] = ['photo', 'logo', 'favicon']

export function parseUploadKind(value: FormDataEntryValue | null): UploadKind {
  if (typeof value === 'string' && ALLOWED_KINDS.includes(value as UploadKind)) {
    return value as UploadKind
  }

  return 'photo'
}

export function getAllowedUploadTypes(kind: UploadKind): readonly string[] {
  if (kind === 'logo') {
    return [...RASTER_ALLOWED_TYPES, SVG_LOGO_TYPE]
  }

  if (kind === 'favicon') {
    return FAVICON_ALLOWED_TYPES
  }

  return RASTER_ALLOWED_TYPES
}

export function isSvgLogoUpload(
  kind: UploadKind,
  contentType: string,
): boolean {
  return kind === 'logo' && contentType === SVG_LOGO_TYPE
}

export function matchesUploadSignature(
  kind: UploadKind,
  contentType: string,
  buffer: Buffer,
): boolean {
  if (contentType === 'image/jpeg') {
    return buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
  }

  if (contentType === 'image/png') {
    return buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
  }

  if (contentType === 'image/webp') {
    return buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
  }

  if (contentType === 'image/x-icon') {
    return kind === 'favicon' &&
      buffer.length >= 4 &&
      buffer[0] === 0x00 &&
      buffer[1] === 0x00 &&
      buffer[2] === 0x01 &&
      buffer[3] === 0x00
  }

  return isSvgLogoUpload(kind, contentType)
}
