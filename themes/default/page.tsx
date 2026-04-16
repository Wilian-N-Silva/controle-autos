import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getTenantStorefrontStatus, getPublicVehicles } from './actions'
import { track } from '@/lib/analytics/track'
import StoreUnavailable from './store-unavailable'

function formatBrl(value: string): string {
  const num = parseFloat(value)
  if (isNaN(num)) return '-'
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

type Props = {
  params: Promise<{ slug: string }>
}

export default async function StorePage({ params }: Props) {
  const { slug } = await params
  const result = await getTenantStorefrontStatus(slug)
  if (!result) notFound()

  const { tenant, status } = result
  if (status === 'unavailable') {
    return <StoreUnavailable businessName={tenant.businessName} />
  }

  const vehicles = await getPublicVehicles(tenant.id)

  track({ tenantId: tenant.id, eventType: 'store_view', path: `/${slug}` })

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {tenant.businessName}
        </h1>
        <p className="text-gray-500 mt-1">
          {vehicles.length}{' '}
          {vehicles.length === 1 ? 'veículo disponível' : 'veículos disponíveis'}
        </p>
      </div>

      {/* Vehicle grid */}
      {vehicles.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          Nenhum veículo disponível no momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((vehicle) => {
            const photos = (vehicle.photos as string[]) ?? []
            const coverPhoto = photos[0]
            const isReserved = vehicle.status === 'reserved'

            return (
              <Link
                key={vehicle.id}
                href={`/veiculo/${vehicle.slug}`}
                className="group rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow bg-white"
              >
                <div className="aspect-video bg-gray-100 relative">
                  {coverPhoto ? (
                    <img
                      src={coverPhoto}
                      alt={vehicle.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                      Sem foto
                    </div>
                  )}
                  {isReserved && (
                    <span className="absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 font-medium">
                      Reservado
                    </span>
                  )}
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <h3 className="font-medium text-sm text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                    {vehicle.title}
                  </h3>
                  <p
                    className="text-lg font-bold"
                    style={{ color: 'var(--tenant-primary)' }}
                  >
                    {formatBrl(vehicle.price)}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                    <span>
                      {vehicle.yearManufacture}/{vehicle.yearModel}
                    </span>
                    <span>{vehicle.usageValue?.toLocaleString('pt-BR')} km</span>
                    <span className="capitalize">{vehicle.transmissionType}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
