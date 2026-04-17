import { z } from 'zod'

function emptyToUndefined(value: string | undefined) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

const safeHttpUrl = z
  .string()
  .trim()
  .url('URL inválida')
  .refine((value) => {
    try {
      const url = new URL(value)
      return url.protocol === 'https:' || url.protocol === 'http:'
    } catch {
      return false
    }
  }, 'Use apenas URLs HTTP ou HTTPS')

function isControlledPublicAssetUrl(value: string): boolean {
  const publicUrl = process.env.R2_PUBLIC_URL
  if (!publicUrl) return false

  try {
    const asset = new URL(value)
    const base = new URL(publicUrl)
    const basePath = base.pathname.endsWith('/')
      ? base.pathname
      : `${base.pathname}/`

    return asset.origin === base.origin && asset.pathname.startsWith(basePath)
  } catch {
    return false
  }
}

const controlledPublicAssetUrl = safeHttpUrl.refine(
  isControlledPublicAssetUrl,
  'Envie logotipo e favicon pelo upload da plataforma.',
)

const optionalControlledPublicAssetUrl = z.preprocess(
  (value) => emptyToUndefined(typeof value === 'string' ? value : undefined),
  controlledPublicAssetUrl.optional(),
)

const optionalTrimmedEmail = z.preprocess(
  (value) => emptyToUndefined(typeof value === 'string' ? value : undefined),
  z.string().email('E-mail inválido').optional(),
)

const optionalWhatsapp = z.preprocess(
  (value) => emptyToUndefined(typeof value === 'string' ? value : undefined),
  z
    .string()
    .regex(/^\d{10,11}$/, 'WhatsApp inválido')
    .optional(),
)

const optionalHexColor = z.preprocess(
  (value) => emptyToUndefined(typeof value === 'string' ? value : undefined),
  z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Cor inválida')
    .optional(),
)

const optionalInstagramHandle = z.preprocess(
  (value) => emptyToUndefined(typeof value === 'string' ? value : undefined),
  z
    .string()
    .regex(/^@?[A-Za-z0-9._]{1,30}$/, 'Instagram inválido')
    .transform((value) => (value.startsWith('@') ? value : `@${value}`))
    .optional(),
)

const optionalFacebookUrl = z.preprocess(
  (value) => emptyToUndefined(typeof value === 'string' ? value : undefined),
  safeHttpUrl.optional(),
)

export const profileSchema = z.object({
  logoUrl: optionalControlledPublicAssetUrl,
  faviconUrl: optionalControlledPublicAssetUrl,
  primaryColor: optionalHexColor,
  phoneWhatsapp: optionalWhatsapp,
  email: optionalTrimmedEmail,
  socialLinks: z
    .object({
      instagram: optionalInstagramHandle,
      facebook: optionalFacebookUrl,
    })
    .optional(),
})

export type ProfileInput = z.infer<typeof profileSchema>
