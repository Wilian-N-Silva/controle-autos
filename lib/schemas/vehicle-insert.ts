import { z } from 'zod'

export const vehicleInsertSchema = z.object({
  type: z.enum(['car', 'motorcycle', 'truck', 'nautical', 'machinery']),
  bodyType: z.enum([
    'hatchback', 'sedan', 'suv', 'pickup', 'coupe', 'convertible', 'wagon',
    'minivan', 'van', 'buggy', 'street', 'scooter', 'sport', 'touring',
    'trail', 'custom', 'quad', 'trike', 'moped', 'jetski', 'speedboat',
    'boat', 'sailboat', 'truck_light', 'truck_heavy', 'bus', 'machinery', 'other',
  ]),
  status: z.enum(['available', 'reserved', 'sold', 'hidden']).default('available'),
  featured: z.boolean().default(false),

  brand: z.string().min(1),
  model: z.string().min(1),
  version: z.string().min(1),

  licensePlate: z.string().min(1),
  vin: z.string().optional(),

  fipeCode: z.string().optional(),
  fipePriceRegister: z.string().optional(),

  yearManufacture: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  yearModel: z.number().int().min(1900).max(new Date().getFullYear() + 1),

  fuelType: z.enum(['gasoline', 'ethanol', 'flex', 'diesel', 'electric', 'hybrid', 'gas_ngv']),
  transmissionType: z.enum(['manual', 'automatic', 'automated', 'cvt', 'other']),
  color: z.string().min(1),
  armored: z.boolean().default(false),

  usageUnitType: z.enum(['km', 'hours']).default('km'),
  usageValue: z.number().int().min(0),

  price: z.string().min(1),
  promotionalPrice: z.string().nullable().optional(),

  aiDescription: z.string().optional(),
  options: z.array(z.string()).default([]),
  details: z.array(z.string()).default([]),
  photos: z.array(z.string()).default([]),
})

export type VehicleInsertInput = z.infer<typeof vehicleInsertSchema>
