import { z } from 'zod'
import { isSafeCustomDomain, normalizeDomain } from '@/lib/security/domain'

export const domainSchema = z.object({
  domain: z
    .string()
    .min(4, 'Domínio muito curto')
    .transform((value) => normalizeDomain(value))
    .refine(isSafeCustomDomain, 'Domínio inválido'),
})

export type DomainInput = z.infer<typeof domainSchema>
