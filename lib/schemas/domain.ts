import { z } from 'zod'

export const domainSchema = z.object({
  domain: z
    .string()
    .min(4, 'Domínio muito curto')
    .regex(
      /^([a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/,
      'Domínio inválido',
    )
    .transform((v) => v.toLowerCase()),
})

export type DomainInput = z.infer<typeof domainSchema>
