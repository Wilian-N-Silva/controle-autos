import { notFound } from 'next/navigation'
import Link from 'next/link'
import { SearchIcon, MapPinIcon, ShieldCheckIcon, SlidersHorizontalIcon } from 'lucide-react'
import { getTenantStorefrontStatus, getPublicVehicles } from './actions'
import { track } from '@/lib/analytics/track'
import StoreUnavailable from './store-unavailable'
import StorefrontWhatsAppCta from './storefront-whatsapp-cta'

function formatBrl(value: string): string {
  const num = parseFloat(value)
  if (isNaN(num)) return '-'
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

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
  const normalizedQuery = normalize(query)

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesStatus =
      statusFilter === 'all' ? true : vehicle.status === statusFilter
    const searchable = normalize(
      `${vehicle.title} ${vehicle.brand} ${vehicle.model} ${vehicle.version} ${vehicle.color}`,
    )
    const matchesQuery = normalizedQuery ? searchable.includes(normalizedQuery) : true
    return matchesStatus && matchesQuery
  })

  const reservedCount = vehicles.filter((vehicle) => vehicle.status === 'reserved').length
  const location = [tenant.addressCity, tenant.addressState].filter(Boolean).join('/')
  const primaryColor = tenant.primaryColor || '#2563eb'

  track({ tenantId: tenant.id, eventType: 'store_view', path: `/${slug}` })

  return (
    <>
      <div className="bg-gray-50">
        <section className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-12">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-500">
              {location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPinIcon className="h-4 w-4" />
                  {location}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheckIcon className="h-4 w-4" />
                Estoque revisado pela loja
              </span>
            </div>
            <h1 className="max-w-3xl text-3xl font-bold leading-tight text-gray-950 sm:text-4xl">
              {tenant.businessName}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-gray-600">
              Encontre o proximo veiculo com atendimento direto da unidade,
              detalhes completos e fotos organizadas para comparar sem pressa.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-gray-600">
              <strong className="text-gray-950">
                {vehicles.length} {vehicles.length === 1 ? 'veiculo' : 'veiculos'}
              </strong>
              {reservedCount > 0 && <span>{reservedCount} reservados</span>}
              {tenant.phoneWhatsapp && <span>Atendimento por WhatsApp</span>}
            </div>
          </div>

          {vehicles[0] ? (
            <Link
              href={`/veiculo/${vehicles[0].slug}`}
              className="group overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-lg"
            >
              <div className="aspect-[4/3] bg-gray-100">
                {((vehicles[0].photos as string[]) ?? [])[0] ? (
                  <img
                    src={((vehicles[0].photos as string[]) ?? [])[0]}
                    alt={vehicles[0].title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
                    Foto em breve
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-sm text-gray-500">Destaque do estoque</p>
                  <h2 className="font-semibold text-gray-950">{vehicles[0].title}</h2>
                </div>
                <strong style={{ color: primaryColor }}>
                  {formatBrl(vehicles[0].price)}
                </strong>
              </div>
            </Link>
          ) : null}
        </section>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <form className="mb-6 grid gap-3 rounded-lg border border-gray-200 bg-white p-3 sm:grid-cols-[1fr_auto_auto]">
          <label className="relative block">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              name="q"
              defaultValue={query}
              placeholder="Buscar por modelo, versao ou cor"
              className="h-11 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-sm outline-none focus:border-gray-400"
            />
          </label>
          <label className="relative block">
            <SlidersHorizontalIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              name="status"
              defaultValue={statusFilter}
              className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-8 text-sm outline-none focus:border-gray-400 sm:w-44"
            >
              <option value="all">Todos</option>
              <option value="reserved">Reservados</option>
            </select>
          </label>
          <button
            type="submit"
            className="h-11 rounded-lg px-5 text-sm font-semibold text-white"
            style={{ backgroundColor: primaryColor }}
          >
            Filtrar
          </button>
        </form>

        {filteredVehicles.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white px-6 text-center">
            <h2 className="text-lg font-semibold text-gray-900">Nenhum veiculo encontrado</h2>
            <p className="mt-2 max-w-md text-sm text-gray-500">
              Ajuste a busca ou fale com a loja para receber sugestoes compativeis com o que voce procura.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVehicles.map((vehicle) => {
              const photos = (vehicle.photos as string[]) ?? []
              const coverPhoto = photos[0]
              const isReserved = vehicle.status === 'reserved'

              return (
                <Link
                  key={vehicle.id}
                  href={`/veiculo/${vehicle.slug}`}
                  className="group overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="relative aspect-[4/3] bg-gray-100">
                    {coverPhoto ? (
                      <img
                        src={coverPhoto}
                        alt={vehicle.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
                        Foto em breve
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-2 py-1 text-xs font-semibold text-gray-800 shadow-sm">
                      {vehicle.yearManufacture}/{vehicle.yearModel}
                    </span>
                    {isReserved && (
                      <span className="absolute right-3 top-3 rounded-lg bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
                        Reservado
                      </span>
                    )}
                  </div>
                  <div className="flex min-h-44 flex-col gap-3 p-4">
                    <div>
                      <h3 className="line-clamp-2 font-semibold text-gray-950 transition-colors group-hover:text-gray-700">
                        {vehicle.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {vehicle.brand} {vehicle.model} {vehicle.version}
                      </p>
                    </div>
                    <p className="text-xl font-bold" style={{ color: primaryColor }}>
                      {formatBrl(vehicle.price)}
                    </p>
                    <div className="mt-auto grid grid-cols-3 gap-2 text-xs text-gray-500">
                      <span>{vehicle.usageValue.toLocaleString('pt-BR')} km</span>
                      <span className="capitalize">{vehicle.transmissionType}</span>
                      <span>{vehicle.color}</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>

      {tenant.phoneWhatsapp && (
        <StorefrontWhatsAppCta phone={tenant.phoneWhatsapp} slug={slug} />
      )}
    </>
  )
}
