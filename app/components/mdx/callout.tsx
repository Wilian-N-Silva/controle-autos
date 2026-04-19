import { InfoIcon, AlertTriangleIcon, LightbulbIcon } from 'lucide-react'

const styles = {
  info: {
    bg: 'border-blue-400/30 bg-blue-500/10 text-blue-50',
    icon: <InfoIcon className="h-5 w-5 shrink-0 text-blue-300" />,
  },
  warning: {
    bg: 'border-amber-400/30 bg-amber-500/10 text-amber-50',
    icon: <AlertTriangleIcon className="h-5 w-5 shrink-0 text-amber-300" />,
  },
  tip: {
    bg: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-50',
    icon: <LightbulbIcon className="h-5 w-5 shrink-0 text-emerald-300" />,
  },
}

export function Callout({
  type = 'info',
  children,
}: {
  type?: 'info' | 'warning' | 'tip'
  children: React.ReactNode
}) {
  const s = styles[type]
  return (
    <div className={`my-5 flex gap-3 rounded-lg border p-4 ${s.bg}`}>
      {s.icon}
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  )
}
