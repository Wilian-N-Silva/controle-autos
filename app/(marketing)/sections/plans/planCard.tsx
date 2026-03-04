import Button from '@/app/components/button'
import { Plan } from './plans.types'

type planCardProps = {
  cardIndex: number
  data: Plan
}

export default function PlanCard({ cardIndex, data }: planCardProps) {
  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-col gap-4">
        <div className="h-48 w-full border border-neutral-50/50 bg-neutral-50/2 p-4 rounded-2xl flex flex-col justify-between">
          <h3>{data.title}</h3>
          <h4>
            R$&nbsp;
            <span className="font-black text-[2.5rem] leading-1.2">
              {data.price}
            </span>
            /mês
          </h4>
        </div>
        <Button variant="primary">Escolher {data.title}</Button>
      </div>
      <ul className="flex flex-col gap-4 px-2">
        {data.benefits.map((benefit, index) => (
          <li key={`benefit-${cardIndex}-${index}`}>{benefit}</li>
        ))}
      </ul>
    </div>
  )
}
