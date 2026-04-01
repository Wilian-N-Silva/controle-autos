import type { Vehicle, Tenant } from '@/types'

export type VehicleWithTenant = Vehicle & { tenant: Tenant }

export type TemplateName = 'classico' | 'vitrine' | 'etiqueta'

export type TemplateProps = {
  vehicle: VehicleWithTenant
  qrUrl: string
}
