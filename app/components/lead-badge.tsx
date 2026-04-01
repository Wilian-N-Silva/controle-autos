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
    <span className="ml-auto flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-xs font-bold">
      {count > 9 ? '9+' : count}
    </span>
  )
}
