'use client'

import Image from 'next/image'
import Button from './button'
import { signOut } from '../platform/(dashboard)/actions'
import {
  CircleQuestionMarkIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  SparklesIcon,
  UsersIcon,
  WarehouseIcon,
} from 'lucide-react'
import { usePathname } from 'next/navigation'
import CreditBadge from './credit-badge'

const links = [
  { href: '/', label: 'Dashboard', icon: <LayoutDashboardIcon /> },
  { href: '/vehicles', label: 'Pátio', icon: <WarehouseIcon /> },
  { href: '/leads', label: 'Leads', icon: <UsersIcon /> },
  { href: '/credits', label: 'Créditos IA', icon: <SparklesIcon /> },
]

export default function Sidebar() {

  return (
    <aside className="w-70 h-full flex flex-col bg-linear-to-t from-nocturne-700 to-nocturne-900 rounded-tr-4xl rounded-br-4xl px-6 py-8 gap-8 justify-between">
      <div>
        <Image
          className="mx-auto"
          src="/logo_controle-autos_neutral-50.svg"
          alt=""
          width={148}
          height={48}
        />
      </div>

      <div className="flex flex-col h-full justify-between divide-y divide-white/5">
        <div className="flex flex-col justify-start gap-2 h-full">
          {links.map(({ href, label, icon }) => (
            <Button
              key={href}
              href={href}
              icon={icon}
              align="left"
              variant="ghost"
            >
              {label}
            </Button>
          ))}
        </div>
        <div className="flex flex-col gap-2 justify-end pt-2">
          <Button
            onClick={signOut}
            icon={<CircleQuestionMarkIcon />}
            variant="ghost"
            align="left"
          >
            Central de ajuda
          </Button>
          <Button
            onClick={signOut}
            icon={<LogOutIcon />}
            variant="ghost"
            align="left"
          >
            Sair
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <CreditBadge />
        <div className="flex flex-col gap-6 rounded-3xl p-6 bg-nocturne-800">
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-xl">Seja Pro</h3>
            <p className="text-sm">
              Contrate o plano Pro agora e tenha mais benefícios
            </p>
          </div>
          <Button className="w-full" variant="secondary">
            Saiba mais
          </Button>
        </div>
        <div className="text-center">
          <span className="">v.0.0.1.a</span>
        </div>
      </div>
    </aside>
  )
}
