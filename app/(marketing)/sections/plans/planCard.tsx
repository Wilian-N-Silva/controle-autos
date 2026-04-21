import Button from '@/app/components/button'
import { cn } from '@/lib/utils/cn'
import { CheckIcon } from 'lucide-react'
import { Plan } from './plans.types'

type planCardProps = {
  cardIndex: number
  data: Plan
}

export default function PlanCard({ cardIndex, data }: planCardProps) {
  return (
    <article
      className={cn(
        'flex h-full w-full flex-col justify-between gap-6 rounded-lg border border-white/40 bg-white/[0.06] p-6',
        data.featured && 'border-white/70 bg-white/10 shadow-xl shadow-black/20',
      )}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h3>{data.title}</h3>
            <span className="rounded-md border border-white/30 bg-white/10 px-2 py-1 text-xs font-semibold text-white">
              {data.eyebrow}
            </span>
          </div>
          <p className="text-sm text-white/85">{data.description}</p>
          <div>
            <h4 className="flex flex-wrap items-end gap-x-2 gap-y-1">
              <span className="font-black text-[2.5rem] leading-[1]">
                {data.price}
              </span>
              <span className="pb-1 text-base font-medium text-white/80">
                {data.period}
              </span>
            </h4>
            {data.billingNote && (
              <p className="mt-2 text-sm text-white/75">{data.billingNote}</p>
            )}
          </div>
        </div>
        <Button
          variant={data.featured ? 'primary' : 'outline'}
          href={data.ctaHref}
          className="w-full border-white/40 text-white hover:bg-white/10 hover:text-white"
        >
          {data.ctaLabel}
        </Button>
      </div>
      <ul className="flex flex-col gap-3">
        {data.benefits.map((benefit, index) => (
          <li
            key={`benefit-${cardIndex}-${index}`}
            className="flex gap-3 text-sm text-white/85"
          >
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-white" />
            <span>{benefit}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}
