import { notFound } from 'next/navigation'
import { getVehicleWithTenant } from '../../actions'
import QrPrintClient from './qr-print-client'
import Button from '@/app/components/button'

type Props = {
  params: Promise<{ id: string }>
}

export default async function QrPrintPage({ params }: Props) {
  const { id } = await params
  const vehicle = await getVehicleWithTenant(id)

  if (!vehicle) notFound()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button href={`/vehicles/${id}`} variant="ghost" size="sm">
          &larr; Voltar
        </Button>
        <h1 className="text-lg font-semibold">QR Code &mdash; {vehicle.title}</h1>
      </div>

      <QrPrintClient vehicle={vehicle} />
    </div>
  )
}
