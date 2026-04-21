import { Children } from 'react'

export function Steps({ children }: { children: React.ReactNode }) {
  const items = Children.toArray(children).filter(Boolean)
  return (
    <ol className="my-5 space-y-3 pl-0">
      {items.map((child, i) => (
        <li key={i} className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-bg-solid)] text-sm font-bold text-[var(--accent-fg-on-solid)]">
            {i + 1}
          </span>
          <div className="pt-0.5 text-sm leading-relaxed text-white/80">
            {child}
          </div>
        </li>
      ))}
    </ol>
  )
}
