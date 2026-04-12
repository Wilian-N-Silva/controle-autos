export type UploadKind = 'photo' | 'logo' | 'favicon'

const GENERAL_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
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
    return [...GENERAL_ALLOWED_TYPES, SVG_LOGO_TYPE]
  }

  return GENERAL_ALLOWED_TYPES
}

export function isSvgLogoUpload(
  kind: UploadKind,
  contentType: string,
): boolean {
  return kind === 'logo' && contentType === SVG_LOGO_TYPE
}
