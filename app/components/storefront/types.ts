export type StorefrontTenant = {
  slug: string
  businessName: string
  logoUrl?: string | null
  primaryColor?: string | null
  phoneWhatsapp?: string | null
  email?: string | null
  addressStreet?: string | null
  addressNumber?: string | null
  addressCity?: string | null
  addressState?: string | null
}

export type StorefrontVehicle = {
  id: string
  slug: string
  title: string
  brand: string
  model: string
  version: string
  status: string
  featured: boolean
  photos: string[]
  yearManufacture: number
  yearModel: number
  usageValue: number
  usageUnitType: string
  fuelType: string
  transmissionType: string
  color: string
  armored: boolean
  price: string
  promotionalPrice?: string | null
  aiDescription?: string | null
  options?: string[]
}
