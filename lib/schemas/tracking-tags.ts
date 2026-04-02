import { z } from 'zod'

export const trackingTagsSchema = z.object({
  gtmId: z
    .string()
    .trim()
    .regex(/^GTM-[A-Z0-9]+$/, 'Formato inválido (ex: GTM-XXXXXX)')
    .or(z.literal(''))
    .optional(),
  gaId: z
    .string()
    .trim()
    .regex(/^G-[A-Z0-9]+$/, 'Formato inválido (ex: G-XXXXXX)')
    .or(z.literal(''))
    .optional(),
  metaPixelId: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Formato inválido (somente números)')
    .or(z.literal(''))
    .optional(),
})

export type TrackingTagsInput = z.infer<typeof trackingTagsSchema>
