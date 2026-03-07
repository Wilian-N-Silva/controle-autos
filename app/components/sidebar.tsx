// components/Sidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/vehicles', label: 'Pátio' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-60 border-r h-full flex flex-col p-4 gap-1">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className={`
            px-3 py-2 rounded text-sm font-medium transition-colors
            ${
              pathname === href
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-600 hover:bg-slate-100'
            }
          `}
        >
          {label}
        </Link>
      ))}
    </aside>
  )
}
