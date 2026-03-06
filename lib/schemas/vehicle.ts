// lib/schemas/vehicle.ts
import { z } from 'zod'

export const vehicleSchema = z.object({
  type: z.enum(['car', 'motorcycle', 'truck', 'van']),
  body_type: z.enum([
    'sedan',
    'hatchback',
    'suv',
    'pickup',
    'coupe',
    'minivan',
    'convertible',
    'wagon',
  ]),
  brand: z.string().min(1),
  model: z.string().min(1),
  version: z.string().min(1),

  fipe_price_register: z.number().positive(),
  price: z.number().positive(),

  year_manufacture: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear() + 1),
  year_model: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear() + 1),
  fuel_type: z.enum([
    'gasoline',
    'ethanol',
    'flex',
    'diesel',
    'electric',
    'hybrid',
  ]),
  transmission_type: z.enum(['manual', 'automatic', 'cvt', 'dct']),
  color: z.string().min(1),
  armored: z.boolean(),

  usage_unit_type: z.enum(['km', 'mi']),
  usage_value: z.number().int().min(0),

  options: z.array(z.string()),
  details: z.array(z.string()),
})

// Deriva o type direto do schema — fonte única de verdade
export type Vehicle = z.infer<typeof vehicleSchema>
