import { listTenants } from './actions'
import Link from 'next/link'
import TenantFilters from './tenant-filters'

const planBadge: Record<string, { label: string; className: string }> = {
  test_drive: { label: 'Test-drive', className: 'bg-yellow-600/20 text-yellow-400' },
  start: { label: 'Start', className: 'bg-blue-600/20 text-blue-400' },
  turbo: { label: 'Turbo', className: 'bg-emerald-600/20 text-emerald-400' },
}

const statusBadge: Record<string, { label: string; className: string }> = {
  trialing: { label: 'Trialing', className: 'bg-yellow-600/20 text-yellow-400' },
  pending: { label: 'Pendente', className: 'bg-orange-600/20 text-orange-400' },
  active: { label: 'Ativo', className: 'bg-green-600/20 text-green-400' },
  past_due: { label: 'Inadimplente', className: 'bg-red-600/20 text-red-400' },
  canceled: { label: 'Cancelado', className: 'bg-white/10 text-white/50' },
}

export default async function TenantsPage(props: {
  searchParams: Promise<{
    search?: string
    plan?: string
    status?: string
    page?: string
  }>
}) {
  const searchParams = await props.searchParams
  const page = parseInt(searchParams.page ?? '1', 10)

  const { items, total } = await listTenants({
    search: searchParams.search,
    planTier: searchParams.plan,
    subscriptionStatus: searchParams.status,
    page,
    perPage: 20,
  })

  const totalPages = Math.ceil(total / 20)

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">
          Unidades ({total})
        </h1>
      </div>

      <TenantFilters
        search={searchParams.search}
        plan={searchParams.plan}
        status={searchParams.status}
      />

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-white/40 border-b border-white/10">
              <th className="pb-3 pr-4">Unidade</th>
              <th className="pb-3 pr-4">Slug</th>
              <th className="pb-3 pr-4">Plano</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3 pr-4 text-right">Veículos</th>
              <th className="pb-3 pr-4 text-right">Créditos</th>
              <th className="pb-3 pr-4">Criado em</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {items.map((t) => {
              const plan = planBadge[t.planTier] ?? { label: t.planTier, className: 'bg-white/10 text-white/50' }
              const st = statusBadge[t.subscriptionStatus] ?? { label: t.subscriptionStatus, className: 'bg-white/10 text-white/50' }
              return (
                <tr key={t.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 pr-4">
                    <Link
                      href={`/admin/tenants/${t.id}`}
                      className="text-blue-400 hover:underline"
                    >
                      {t.businessName}
                    </Link>
                    <p className="text-xs text-white/30">{t.ownerEmail}</p>
                  </td>
                  <td className="py-3 pr-4 text-white/60">{t.slug}</td>
                  <td className="py-3 pr-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${plan.className}`}>
                      {plan.label}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${st.className}`}>
                      {st.label}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right">{t.vehicleCount}</td>
                  <td className="py-3 pr-4 text-right">
                    {t.aiMonthlyCredits + t.aiTopupCredits}
                  </td>
                  <td className="py-3 pr-4 text-white/40">
                    {new Date(t.createdAt).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              )
            })}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-white/40">
                  Nenhuma unidade encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2 justify-center">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={{
                pathname: '/admin/tenants',
                query: {
                  ...(searchParams.search ? { search: searchParams.search } : {}),
                  ...(searchParams.plan ? { plan: searchParams.plan } : {}),
                  ...(searchParams.status ? { status: searchParams.status } : {}),
                  page: p.toString(),
                },
              }}
              className={`px-3 py-1 rounded text-sm ${
                p === page
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
