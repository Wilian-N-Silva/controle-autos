'use client'

import { ChevronDownIcon } from 'lucide-react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import NotificationDropdown from './notification-dropdown'
import { useTenant } from '@/lib/contexts/tenant-context'

export const routeTitles: Record<string, string> = {
  '/': 'Início',
  '/analytics': 'Relatório',
  '/vehicles': 'Pátio',
  '/vehicles/new': 'Novo veículo',
  '/leads': 'Leads',
  '/credits': 'Créditos IA',
  '/finance': 'Financeiro',
  '/settings': 'Configurações',
}

export default function DashBoardHeader() {
  const pathname = usePathname()
  const { user } = useTenant()
  const title = routeTitles[pathname] ?? 'Dashboard'

  const initials = user.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?'

  return (
    <div className="flex flex-row justify-between items-center">
      <h1>{title}</h1>
      <div className="flex flex-row gap-4 items-center">
        <NotificationDropdown />
        <a href="/profile" className="flex flex-row gap-2 items-center hover:opacity-80 transition-opacity">
          {user.image ? (
            <div className="rounded-full overflow-hidden">
              <Image
                src={user.image}
                alt={user.name}
                width={40}
                height={40}
              />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-sm font-medium text-white">
              {initials}
            </div>
          )}
          <span>{user.name || user.email}</span>
          <ChevronDownIcon />
        </a>
      </div>
    </div>
  )
}
