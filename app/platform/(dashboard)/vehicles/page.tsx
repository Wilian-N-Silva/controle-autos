import { PlusIcon } from 'lucide-react'
import { getVehicles } from './actions'
import VehicleCard from './vehicle-card'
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

      {vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <p className="text-white/40">Nenhum veículo cadastrado</p>
          <Button href="/vehicles/new" icon={<PlusIcon className="w-4 h-4" />}>
            Cadastrar primeiro veículo
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      )}
    </div>
  )
}
