export type FuelType =
  | `flex`
  | `gasoline`
  | `ethanol`
  | `diesel`
  | `electric`
  | `hybrid`
  | `gas_ngv`
export type TransmissionType =
  | 'manual'
  | 'automatic'
  | 'automated'
  | 'cvt'
  | 'other'
export type BodyType =
  | `hatchback`
  | `sedan`
  | `suv`
  | `pickup`
  | `coupe`
  | `convertible`
  | `wagon`
  | `minivan`
  | `van`
  | `buggy`
  | `street`
  | `scooter`
  | `sport`
  | `touring`
  | `trail`
  | `custom`
  | `quad`
  | `trike`
  | `moped`
  | `jetski`
  | `speedboat`
  | `boat`
  | `sailboat`
  | `truck_light`
  | `truck_heavy`
  | `bus`
  | `machinery`
  | `other`

export type VehicleType =
  | 'car'
  | 'motorcycle'
  | 'truck'
  | 'nautical'
  | 'machinery'
export type UsageUnitType = 'km' | 'hours'

export type Vehicle = {
  id?: string
  tenant_id?: string
  type: VehicleType
  body_type: BodyType
  // status
  // b2b_visible
  brand: string
  model: string
  version: string
  // title
  // slug
  fipe_code?: string
  fipe_price_register: number
  license_plate: string
  vin?: string
  year_manufacture: number
  year_model: number
  fuel_type: FuelType
  transmission_type: TransmissionType
  color: string
  armored: boolean
  usage_unit_type: UsageUnitType
  usage_value: number
  price: number // preço de venda
  promotional_price: number // preço de venda
  // exchange_accepted
  // ai_description
  options: string[]
  // photos: string[]
  details: string[]
  // created_at?: string // ISO string
  // updated_at?: string // ISO string
}
