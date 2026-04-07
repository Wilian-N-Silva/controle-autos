import { Children } from 'react'

export function Steps({ children }: { children: React.ReactNode }) {
  const items = Children.toArray(children).filter(Boolean)
  return (
    <ol className="my-4 space-y-3 list-none pl-0">
      {items.map((child, i) => (
        <li key={i} className="flex gap-3">
          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-600 text-white text-sm font-bold shrink-0">
            {i + 1}
          </span>
          <div className="text-sm leading-relaxed pt-0.5">{child}</div>
        </li>
      ))}
    </ol>
  )
}
