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
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold">Veículos</h1>
          <span className="text-sm text-white/40">
            {capacity.current} / {capacity.limit}
          </span>
          <span className="text-sm text-white/30 flex items-center gap-1">
            <SearchIcon className="w-3.5 h-3.5" />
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
            icon={<PlusIcon className="w-4 h-4" />}
          >
            Novo veículo
          </Button>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-sm text-amber-400">Limite atingido</span>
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
