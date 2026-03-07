import { Vehicle } from '@/types'
import Image from 'next/image'

type Props = {
  data: Partial<Vehicle> | null
}

export default function VehicleConfirmationCard({ data }: Props) {
  return (
    <div className="flex flex-row gap-4 items-center opacity bg-white/5 p-4 rounded-2xl">
      <div className="w-16 aspect-square bg-white">
        <Image
          src={`https://placehold.co/64x64.webp`}
          alt=""
          width={64}
          height={64}
        />
      </div>

      <div className="flex flex-col">
        <span className="uppercase font-medium">{`${data?.brand} - ${data?.model} - ${data?.year_manufacture}/${data?.year_model}`}</span>
        <div className="flex flex-row gap-2">
          <span className="capitalize">{data?.color}</span>
          <span className="capitalize">{data?.fuel_type}</span>
        </div>
      </div>
    </div>
  )
}
