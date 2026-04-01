import { PlusIcon } from 'lucide-react'
import { getVehicles } from './actions'
import VehicleListClient from './vehicle-list-client'
import Button from '@/app/components/button'

export default async function VehiclesPage() {
  const vehicles = await getVehicles()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Veículos</h1>
        <Button href="/vehicles/new" size="sm" icon={<PlusIcon className="w-4 h-4" />}>
          Novo veículo
        </Button>
      </div>
      <VehicleListClient vehicles={vehicles} />
    </div>
  )
}
