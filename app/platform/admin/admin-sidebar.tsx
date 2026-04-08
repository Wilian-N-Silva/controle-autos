'use client'

import Image from 'next/image'
import Button from '@/app/components/button'
import {
  LayoutDashboardIcon,
  StoreIcon,
  UsersIcon,
  MailIcon,
  ArrowLeftIcon,
  LogOutIcon,
} from 'lucide-react'
import { signOut } from '@/app/platform/(dashboard)/actions'

const links = [
  { href: '/admin', label: 'Visão geral', icon: <LayoutDashboardIcon /> },
  { href: '/admin/tenants', label: 'Unidades', icon: <StoreIcon /> },
  { href: '/admin/leads', label: 'Leads', icon: <UsersIcon /> },
  { href: '/admin/newsletters', label: 'Newsletters', icon: <MailIcon /> },
]

export default function AdminSidebar() {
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
            href="/"
            icon={<ArrowLeftIcon />}
            variant="ghost"
            align="left"
          >
            Voltar ao dashboard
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

      <div className="text-center">
        <span className="text-white/30 text-xs">Admin Panel v1.0</span>
      </div>
    </aside>
  )
}
