// types/vehicle.ts

export type FuelType =
  | 'gasoline'
  | 'ethanol'
  | 'flex'
  | 'diesel'
  | 'electric'
  | 'hybrid'
export type TransmissionType = 'manual' | 'automatic' | 'cvt' | 'dct'
export type BodyType =
  | 'sedan'
  | 'hatchback'
  | 'suv'
  | 'pickup'
  | 'coupe'
  | 'minivan'
  | 'convertible'
  | 'wagon'
export type VehicleType = 'car' | 'motorcycle' | 'truck' | 'van'
export type UsageUnitType = 'km' | 'mi'

export type Vehicle = {
  // Identificação
  type: VehicleType
  body_type: BodyType
  brand: string
  model: string
  version: string

  // Precificação
  fipe_price_register: number // preço FIPE no momento do cadastro
  price: number // preço de venda

  // Fabricação
  year_manufacture: number
  year_model: number
  fuel_type: FuelType
  transmission_type: TransmissionType
  color: string
  armored: boolean

  // Uso
  usage_unit_type: UsageUnitType
  usage_value: number

  // Extras
  options: string[]
  details: string[]
}
