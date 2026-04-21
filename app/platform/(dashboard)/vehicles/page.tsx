import { PlusIcon, SearchIcon } from 'lucide-react'
import { getVehicles } from './actions'
import { getTenant } from '@/lib/auth/get-tenant'
import { getVehicleCapacity } from '@/lib/plans'
import { getPlateSearchBalance, isReadOnly } from '@/lib/entitlements'
import { getTenantCustomDomain } from '@/lib/tenant/public-url'
import VehicleListClient from './vehicle-list-client'
import Button from '@/app/components/button'

export default async function VehiclesPage() {
  const [vehicles, { tenant }] = await Promise.all([getVehicles(), getTenant()])
  const capacity = await getVehicleCapacity(tenant.id, tenant.planTier)
  const plateBalance = getPlateSearchBalance(tenant)
  const readOnly = isReadOnly(tenant)
  const customDomain = await getTenantCustomDomain(tenant.id)

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-sm text-muted-foreground">
            {capacity.current} / {capacity.limit}
          </span>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <SearchIcon className="h-3.5 w-3.5" />
            {plateBalance.remaining} buscas
          </span>
        </div>
        {readOnly ? (
          <Button href="/settings" size="sm" variant="secondary">
            Fazer upgrade
          </Button>
        ) : capacity.canAdd ? (
          <Button
            href="/vehicles/new"
            size="sm"
            icon={<PlusIcon className="h-4 w-4" />}
          >
            Novo veiculo
          </Button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-[var(--status-warning-fg)]">
              Limite atingido
            </span>
            <Button href="/settings" size="sm" variant="secondary">
              Upgrade
            </Button>
          </div>
        )}
      </div>
      <VehicleListClient
        vehicles={vehicles}
        tenantSlug={tenant.slug}
        customDomain={customDomain}
      />
    </div>
  )
}
