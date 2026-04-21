import Image from 'next/image'
import { Solution } from './solution.types'

type LPSolutionCardProps = {
  data: Solution
}

export default function LPSolutionCard({ data }: LPSolutionCardProps) {
  return (
    <div className="w-full border border-white/40 bg-white/[0.06] rounded-3xl p-6 flex flex-row gap-8 items-center">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h3 className="text-[2rem] leading-1.2 font-black text-white">
            {data.title}
          </h3>
          <p className="text-[1.125rem] leading-[150%] text-white/80">
            {data.description}
          </p>
        </div>
      </div>
      <div className="w-full max-w-96 overflow-hidden rounded-2xl border border-white/20">
        <Image
          src="https://placehold.co/1080.webp"
          width={384}
          height={384}
          alt=""
        />
      </div>
    </div>
  )
}
