import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getTenantBySlug, getTenantStorefrontStatus, getPublicVehicleBySlug } from '../../actions'
import WhatsAppCta from '../../whatsapp-cta'
import PhoneCta from '../../phone-cta'
import LeadForm from '../../lead-form'
import PhotoGallery from './photo-gallery'
import StoreUnavailable from '../../store-unavailable'
import { track } from '@/lib/analytics/track'
import { serializeJsonForHtmlScript } from '@/lib/security/safe-json'

const FUEL_LABELS: Record<string, string> = {
  gasoline: 'Gasolina',
  ethanol: 'Etanol',
  flex: 'Flex',
  diesel: 'Diesel',
  electric: 'Elétrico',
  hybrid: 'Híbrido',
  gas_ngv: 'GNV',
}

const TRANSMISSION_LABELS: Record<string, string> = {
  manual: 'Manual',
  automatic: 'Automático',
  automated: 'Automatizado',
  cvt: 'CVT',
  other: 'Outro',
}

function formatBrl(value: string): string {
  const num = parseFloat(value)
  if (isNaN(num)) return '-'
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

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
  const description = `${vehicle.title}${location} — ${formatBrl(vehicle.price)} | ${vehicle.yearManufacture}/${vehicle.yearModel} | ${vehicle.usageValue?.toLocaleString('pt-BR')} km`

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

  const photos = (vehicle.photos as string[]) ?? []
  const options = (vehicle.options as string[]) ?? []
  const isReserved = vehicle.status === 'reserved'
  const primaryColor = tenant.primaryColor || '#2563eb'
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
    vehicleTransmission: TRANSMISSION_LABELS[vehicle.transmissionType] ?? vehicle.transmissionType,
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
    <div className="max-w-6xl mx-auto px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonForHtmlScript(jsonLd) }}
      />
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: Photos */}
        <div className="lg:col-span-3">
          <PhotoGallery photos={photos} alt={vehicle.title} />
        </div>

        {/* Right: Info + CTA */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div>
            <div className="flex items-start gap-3">
              <h1 className="text-2xl font-bold text-gray-900">
                {vehicle.title}
              </h1>
              {isReserved && (
                <span className="mt-1 text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 font-medium whitespace-nowrap">
                  Reservado
                </span>
              )}
            </div>
            <p className="text-sm text-gray-400 mt-1">
              {vehicle.brand} {vehicle.model} {vehicle.version}
            </p>
          </div>

          {/* Price */}
          <div>
            {hasPromo ? (
              <>
                <p className="text-sm text-gray-400 line-through">
                  {formatBrl(vehicle.price)}
                </p>
                <p
                  className="text-3xl font-bold"
                  style={{ color: primaryColor }}
                >
                  {formatBrl(vehicle.promotionalPrice!)}
                </p>
              </>
            ) : (
              <p
                className="text-3xl font-bold"
                style={{ color: primaryColor }}
              >
                {formatBrl(vehicle.price)}
              </p>
            )}
          </div>

          {/* Key specs */}
          <div className="grid grid-cols-2 gap-3">
            <Spec label="Ano" value={`${vehicle.yearManufacture}/${vehicle.yearModel}`} />
            <Spec
              label="Km"
              value={`${vehicle.usageValue?.toLocaleString('pt-BR')} ${vehicle.usageUnitType}`}
            />
            <Spec
              label="Combustível"
              value={FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}
            />
            <Spec
              label="Câmbio"
              value={TRANSMISSION_LABELS[vehicle.transmissionType] ?? vehicle.transmissionType}
            />
            <Spec label="Cor" value={vehicle.color} />
            {vehicle.armored && <Spec label="Blindado" value="Sim" />}
          </div>

          {/* CTA */}
          <div className="flex flex-col gap-3 pt-2">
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
          </div>
        </div>
      </div>

      {/* Description */}
      {vehicle.aiDescription && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Descrição
          </h2>
          <p className="text-gray-600 whitespace-pre-line leading-relaxed">
            {vehicle.aiDescription}
          </p>
        </section>
      )}

      {/* Options */}
      {options.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Opcionais
          </h2>
          <div className="flex flex-wrap gap-2">
            {options.map((opt) => (
              <span
                key={opt}
                className="text-sm px-3 py-1 rounded-full bg-gray-100 text-gray-600"
              >
                {opt}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-lg px-3 py-2">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
    </div>
  )
}
