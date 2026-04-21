'use client'

import { useEffect, useState } from 'react'
import { getNewLeadCount } from '../platform/(dashboard)/leads/actions'

export default function LeadBadge() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    getNewLeadCount().then(setCount).catch(() => {})
  }, [])

  if (count === 0) return null

  return (
    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold text-destructive-foreground">
      {count > 9 ? '9+' : count}
    </span>
  )
}
