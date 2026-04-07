import { InfoIcon, AlertTriangleIcon, LightbulbIcon } from 'lucide-react'

const styles = {
  info: {
    bg: 'bg-blue-500/10 border-blue-500/30',
    icon: <InfoIcon className="w-5 h-5 text-blue-400 shrink-0" />,
  },
  warning: {
    bg: 'bg-yellow-500/10 border-yellow-500/30',
    icon: <AlertTriangleIcon className="w-5 h-5 text-yellow-400 shrink-0" />,
  },
  tip: {
    bg: 'bg-emerald-500/10 border-emerald-500/30',
    icon: <LightbulbIcon className="w-5 h-5 text-emerald-400 shrink-0" />,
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
    <div className={`flex gap-3 rounded-lg border p-4 my-4 ${s.bg}`}>
      {s.icon}
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  )
}
