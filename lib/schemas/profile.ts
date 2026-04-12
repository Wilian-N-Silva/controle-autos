import { z } from 'zod'

function emptyToUndefined(value: string | undefined) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

const safePublicUrl = z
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

const optionalSafePublicUrl = z.preprocess(
  (value) => emptyToUndefined(typeof value === 'string' ? value : undefined),
  safePublicUrl.optional(),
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
  safePublicUrl.optional(),
)

export const profileSchema = z.object({
  logoUrl: optionalSafePublicUrl,
  faviconUrl: optionalSafePublicUrl,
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
