import { getLeads, getTenantVehiclesForFilter } from './actions'
import { getTenant } from '@/lib/auth/get-tenant'
import { getEntitlements } from '@/lib/entitlements'
import LeadRow from './lead-row'
import LeadFilters from './lead-filters'
import LeadKanban from './lead-kanban'

type Props = {
  searchParams: Promise<Record<string, string | undefined>>
}

export default async function LeadsPage({ searchParams }: Props) {
  const params = await searchParams
  const filters = {
    status: params.status,
    source: params.source,
    vehicleId: params.vehicleId,
    from: params.from,
    to: params.to,
  }
  const [{ tenant }, leads, vehicles] = await Promise.all([
    getTenant(),
    getLeads(filters),
    getTenantVehiclesForFilter(),
  ])
  const entitlements = getEntitlements(tenant.planTier)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Leads</h1>
        <p className="text-sm text-white/40">
          {leads.length} {leads.length === 1 ? 'lead' : 'leads'}
        </p>
      </div>

      <LeadFilters vehicles={vehicles} />

      {leads.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <p className="text-white/40">Nenhum lead recebido ainda</p>
          <p className="text-sm text-white/30">
            Leads aparecem aqui quando visitantes preenchem o formulário ou
            clicam no WhatsApp na sua vitrine.
          </p>
        </div>
      ) : entitlements.crmMode === 'kanban' ? (
        <LeadKanban leads={leads} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 text-xs text-white/40 uppercase">
                <th className="px-4 py-3 font-medium">Contato</th>
                <th className="px-4 py-3 font-medium">Veículo</th>
                <th className="px-4 py-3 font-medium">Origem</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Data</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <LeadRow key={lead.id} lead={lead} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
