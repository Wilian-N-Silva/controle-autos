import { Vehicle } from '@/types'
import Image from 'next/image'

type Props = {
  data: Partial<Vehicle> | null
  loading: boolean
}

export default function VehicleConfirmationCard({ data, loading }: Props) {
  return loading ? (
    <div className=" w-full max-w-120 opacity bg-white/5  rounded-2xl ">
      <div className="flex flex-row gap-4 p-4 items-center animate-pulse">
        <div className="size-16 aspect-square bg-white rounded-md"></div>

        <div className="flex flex-col w-full gap-2">
          <span className="bg-white h-2 rounded w-56"></span>
          <div className="grid grid-cols-3 gap-2">
            <span className="bg-white col-span-1 h-2 rounded"></span>
            <span className="bg-white col-span-1 h-2 rounded"></span>
          </div>
        </div>
      </div>
    </div>
  ) : (
    <div className="flex flex-row gap-4 items-center opacity bg-white/5 p-4 rounded-2xl">
      <div className="size-16 aspect-square bg-white rounded-md overflow-hidden">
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
