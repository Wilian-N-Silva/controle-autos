// lib/schemas/vehicle.ts
// Zod schema for vehicle form validation — enum values aligned with db/schema/enums.ts
import { z } from 'zod'

export const vehicleFormSchema = z.object({
  type: z.enum(['car', 'motorcycle', 'truck', 'nautical', 'machinery']),
  body_type: z.enum([
    'hatchback',
    'sedan',
    'suv',
    'pickup',
    'coupe',
    'convertible',
    'wagon',
    'minivan',
    'van',
    'buggy',
    'street',
    'scooter',
    'sport',
    'touring',
    'trail',
    'custom',
    'quad',
    'trike',
    'moped',
    'jetski',
    'speedboat',
    'boat',
    'sailboat',
    'truck_light',
    'truck_heavy',
    'bus',
    'machinery',
    'other',
  ]),
  brand: z.string().min(1),
  model: z.string().min(1),
  version: z.string().min(1),
  title: z.string().min(1),

  license_plate: z.string().min(1),
  vin: z.string().optional(),

  fipe_code: z.string().optional(),
  fipe_price_register: z.number().positive().optional(),
  price: z.number().positive(),
  promotional_price: z.number().positive().nullable().optional(),
  featured: z.boolean().default(false),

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
    'gas_ngv',
  ]),
  transmission_type: z.enum([
    'manual',
    'automatic',
    'automated',
    'cvt',
    'other',
  ]),
  color: z.string().min(1),
  armored: z.boolean(),

  usage_unit_type: z.enum(['km', 'hours']),
  usage_value: z.number().int().min(0),

  options: z.array(z.string()),
  details: z.array(z.string()),
})

export type VehicleFormData = z.infer<typeof vehicleFormSchema>
