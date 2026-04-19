import { getLeads, getTenantVehiclesForFilter } from './actions'
import { getTenant } from '@/lib/auth/get-tenant'
import { getEntitlements } from '@/lib/entitlements'
import LeadRow from './lead-row'
import LeadFilters from './lead-filters'
import LeadKanban from './lead-kanban'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/components/ui/table'
import { Card } from '@/app/components/ui/card'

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
    <div className="flex w-full flex-col gap-6">
      <div className="flex sm:justify-end">
        <p className="text-sm text-muted-foreground">
          {leads.length} {leads.length === 1 ? 'lead' : 'leads'}
        </p>
      </div>

      <LeadFilters vehicles={vehicles} />

      {leads.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <p className="text-muted-foreground">Nenhum lead recebido ainda</p>
          <p className="max-w-lg text-sm text-muted-foreground">
            Leads aparecem aqui quando visitantes preenchem o formulario ou
            clicam no WhatsApp na sua vitrine.
          </p>
        </Card>
      ) : entitlements.crmMode === 'kanban' ? (
        <LeadKanban leads={leads} />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="uppercase">
                <TableHead>Contato</TableHead>
                <TableHead>Veiculo</TableHead>
                <TableHead>Origem</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.map((lead) => (
                <LeadRow key={lead.id} lead={lead} />
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}
