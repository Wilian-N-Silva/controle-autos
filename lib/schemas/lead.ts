import { z } from 'zod'

export const leadFormSchema = z.object({
  name: z.string().min(2, 'Nome obrigatório'),
  phone: z.string().min(10, 'Telefone inválido').max(15),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  message: z.string().max(500).optional(),
})

export type LeadFormInput = z.infer<typeof leadFormSchema>
