// types/vehicles.ts
// Canonical types inferred from Drizzle schema.
// Import these instead of defining types manually.

import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import type { vehicles } from '../db/schema/vehicles'

export type Vehicle = InferSelectModel<typeof vehicles>
export type VehicleInsert = InferInsertModel<typeof vehicles>

// Re-export enum value types for convenience.
// These match the pgEnum definitions in db/schema/enums.ts.
export type VehicleType = Vehicle['type']
export type BodyType = Vehicle['bodyType']
export type FuelType = Vehicle['fuelType']
export type TransmissionType = Vehicle['transmissionType']
export type UsageUnitType = Vehicle['usageUnitType']
export type VehicleStatus = Vehicle['status']
