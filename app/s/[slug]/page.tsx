import { notFound } from 'next/navigation'
import { getTenantStorefrontStatus, getPublicVehicles } from './actions'
import { track } from '@/lib/analytics/track'
import StoreUnavailable from './store-unavailable'
import StorefrontWhatsAppCta from './storefront-whatsapp-cta'
import StorefrontHomeView from '@/app/components/storefront/storefront-home-view'
import type { StorefrontVehicle } from '@/app/components/storefront/types'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | undefined>>
}

export default async function StorePage({ params, searchParams }: Props) {
  const [{ slug }, queryParams] = await Promise.all([params, searchParams])
  const result = await getTenantStorefrontStatus(slug)
  if (!result) notFound()

  const { tenant, status } = result
  if (status === 'unavailable') {
    return <StoreUnavailable businessName={tenant.businessName} />
  }

  const vehicles = await getPublicVehicles(tenant.id)
  const query = queryParams.q?.trim() ?? ''
  const statusFilter = queryParams.status === 'reserved' ? 'reserved' : 'all'
  const storefrontTenant = {
    slug: tenant.slug,
    businessName: tenant.businessName,
    logoUrl: tenant.logoUrl,
    primaryColor: tenant.primaryColor,
    phoneWhatsapp: tenant.phoneWhatsapp,
    email: tenant.email,
    addressStreet: tenant.addressStreet,
    addressNumber: tenant.addressNumber,
    addressCity: tenant.addressCity,
    addressState: tenant.addressState,
  }
  const storefrontVehicles: StorefrontVehicle[] = vehicles.map((vehicle) => ({
    id: vehicle.id,
    slug: vehicle.slug,
    title: vehicle.title,
    brand: vehicle.brand,
    model: vehicle.model,
    version: vehicle.version,
    status: vehicle.status,
    featured: vehicle.featured,
    photos: Array.isArray(vehicle.photos) ? (vehicle.photos as string[]) : [],
    yearManufacture: vehicle.yearManufacture,
    yearModel: vehicle.yearModel,
    usageValue: vehicle.usageValue,
    usageUnitType: vehicle.usageUnitType,
    fuelType: vehicle.fuelType,
    transmissionType: vehicle.transmissionType,
    color: vehicle.color,
    armored: vehicle.armored,
    price: vehicle.price,
    promotionalPrice: vehicle.promotionalPrice,
    aiDescription: vehicle.aiDescription,
    options: Array.isArray(vehicle.options) ? (vehicle.options as string[]) : [],
  }))

  track({ tenantId: tenant.id, eventType: 'store_view', path: `/${slug}` })

  return (
    <>
      <StorefrontHomeView
        tenant={storefrontTenant}
        vehicles={storefrontVehicles}
        query={query}
        statusFilter={statusFilter}
      />

      {tenant.phoneWhatsapp && (
        <StorefrontWhatsAppCta phone={tenant.phoneWhatsapp} slug={slug} />
      )}
    </>
  )
}
