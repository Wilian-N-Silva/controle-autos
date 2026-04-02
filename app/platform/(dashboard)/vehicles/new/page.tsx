import VehicleWizard from './wizard'
import { getTenant } from '@/lib/auth/get-tenant'
import { getVehicleCapacity } from '@/lib/plans'
import Button from '@/app/components/button'
import { AlertTriangleIcon } from 'lucide-react'

export default async function NewVehiclePage() {
  const { tenant } = await getTenant()
  const capacity = await getVehicleCapacity(tenant.id, tenant.planTier)

  if (!capacity.canAdd) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <AlertTriangleIcon className="w-12 h-12 text-amber-400" />
        <h2 className="text-xl font-semibold">Limite de veículos atingido</h2>
        <p className="text-white/50 text-center max-w-md">
          Seu plano permite até {capacity.limit} veículos ativos.
          Faça upgrade para adicionar mais veículos.
        </p>
        <Button href="/settings" variant="primary">
          Ver planos
        </Button>
      </div>
    )
  }

  return <VehicleWizard mode="create" />
}
