import { notFound } from 'next/navigation'
import { getVehicle } from '../../actions'
import VehicleWizard from '../../new/wizard'

type Props = {
  params: Promise<{ id: string }>
}

export default async function EditVehiclePage({ params }: Props) {
  const { id } = await params
  const vehicle = await getVehicle(id)

  if (!vehicle) notFound()

  return <VehicleWizard mode="edit" initialData={vehicle} vehicleId={id} />
}
