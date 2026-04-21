import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import {
  getTenantBySlug,
  getTenantStorefrontStatus,
  getPublicVehicleBySlug,
} from '../../actions'
import WhatsAppCta from '../../whatsapp-cta'
import PhoneCta from '../../phone-cta'
import LeadForm from '../../lead-form'
import StoreUnavailable from '../../store-unavailable'
import { track } from '@/lib/analytics/track'
import { serializeJsonForHtmlScript } from '@/lib/security/safe-json'
import StorefrontVehicleDetailView from '@/app/components/storefront/storefront-vehicle-detail-view'
import type { StorefrontVehicle } from '@/app/components/storefront/types'
import {
  FUEL_LABELS,
  TRANSMISSION_LABELS,
  formatBrl,
} from '@/app/components/storefront/format'

type Props = {
  params: Promise<{ slug: string; vehicleSlug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, vehicleSlug } = await params
  const tenant = await getTenantBySlug(slug)
  if (!tenant) return {}

  const vehicle = await getPublicVehicleBySlug(tenant.id, vehicleSlug)
  if (!vehicle) return {}

  const photos = (vehicle.photos as string[]) ?? []
  const city = tenant.addressCity
  const location = city ? ` em ${city}` : ''
  const description = `${vehicle.title}${location} - ${formatBrl(vehicle.price)} | ${vehicle.yearManufacture}/${vehicle.yearModel} | ${vehicle.usageValue?.toLocaleString('pt-BR')} km`

  return {
    title: `${vehicle.title}${location}`,
    description,
    openGraph: {
      title: `${vehicle.title}${location} | ${tenant.businessName}`,
      description,
      ...(photos[0] ? { images: [photos[0]] } : {}),
    },
  }
}

export default async function VehicleDetailPage({ params }: Props) {
  const { slug, vehicleSlug } = await params
  const result = await getTenantStorefrontStatus(slug)
  if (!result) notFound()

  const { tenant, status } = result
  if (status === 'unavailable') {
    return <StoreUnavailable businessName={tenant.businessName} />
  }

  const vehicle = await getPublicVehicleBySlug(tenant.id, vehicleSlug)
  if (!vehicle) notFound()

  const photos = Array.isArray(vehicle.photos) ? (vehicle.photos as string[]) : []
  const options = Array.isArray(vehicle.options) ? (vehicle.options as string[]) : []
  const isReserved = vehicle.status === 'reserved'

  track({
    tenantId: tenant.id,
    eventType: 'vehicle_view',
    vehicleId: vehicle.id,
    path: `/${slug}/veiculo/${vehicleSlug}`,
  })

  const hasPromo =
    vehicle.promotionalPrice &&
    parseFloat(vehicle.promotionalPrice) < parseFloat(vehicle.price)
  const displayPrice = hasPromo ? vehicle.promotionalPrice! : vehicle.price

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
  const storefrontVehicle: StorefrontVehicle = {
    id: vehicle.id,
    slug: vehicle.slug,
    title: vehicle.title,
    brand: vehicle.brand,
    model: vehicle.model,
    version: vehicle.version,
    status: vehicle.status,
    featured: vehicle.featured,
    photos,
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
    options,
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Car',
    name: vehicle.title,
    brand: { '@type': 'Brand', name: vehicle.brand },
    model: vehicle.model,
    vehicleModelDate: String(vehicle.yearModel),
    modelDate: String(vehicle.yearModel),
    dateVehicleFirstRegistered: String(vehicle.yearManufacture),
    color: vehicle.color,
    fuelType: FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType,
    vehicleTransmission:
      TRANSMISSION_LABELS[vehicle.transmissionType] ??
      vehicle.transmissionType,
    mileageFromOdometer: {
      '@type': 'QuantitativeValue',
      value: vehicle.usageValue,
      unitCode: vehicle.usageUnitType === 'km' ? 'KMT' : 'HUR',
    },
    offers: {
      '@type': 'Offer',
      price: displayPrice,
      priceCurrency: 'BRL',
      availability: isReserved
        ? 'https://schema.org/LimitedAvailability'
        : 'https://schema.org/InStock',
      seller: {
        '@type': 'AutoDealer',
        name: tenant.businessName,
        ...(tenant.addressCity && {
          address: {
            '@type': 'PostalAddress',
            streetAddress: [tenant.addressStreet, tenant.addressNumber]
              .filter(Boolean)
              .join(', '),
            addressLocality: tenant.addressCity,
            addressRegion: tenant.addressState,
            postalCode: tenant.addressCep,
            addressCountry: 'BR',
          },
        }),
        ...(tenant.phoneWhatsapp && { telephone: tenant.phoneWhatsapp }),
      },
    },
    ...(vehicle.vin && { vehicleIdentificationNumber: vehicle.vin }),
    ...(photos.length > 0 && { image: photos }),
    ...(vehicle.aiDescription && { description: vehicle.aiDescription }),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonForHtmlScript(jsonLd) }}
      />
      <StorefrontVehicleDetailView
        tenant={storefrontTenant}
        vehicle={storefrontVehicle}
      >
        {tenant.phoneWhatsapp && (
          <WhatsAppCta
            phone={tenant.phoneWhatsapp}
            vehicleTitle={vehicle.title}
            slug={slug}
            vehicleId={vehicle.id}
          />
        )}
        {tenant.phoneWhatsapp && (
          <PhoneCta
            phone={tenant.phoneWhatsapp}
            slug={slug}
            vehicleId={vehicle.id}
          />
        )}
        <LeadForm slug={slug} vehicleId={vehicle.id} />
      </StorefrontVehicleDetailView>
    </>
  )
}
