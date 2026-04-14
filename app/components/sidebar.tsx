'use client'

import Image from 'next/image'
import Button from './button'
import { signOut } from '../platform/(dashboard)/actions'
import {
  BarChart3Icon,
  CircleQuestionMarkIcon,
  LayoutDashboardIcon,
  LifeBuoyIcon,
  LogOutIcon,
  ReceiptTextIcon,
  SettingsIcon,
  SparklesIcon,
  UsersIcon,
  WarehouseIcon,
} from 'lucide-react'
import { usePathname } from 'next/navigation'
import CreditBadge from './credit-badge'
import LeadBadge from './lead-badge'
import { useTenant } from '@/lib/contexts/tenant-context'

const links: { href: string; label: string; icon: React.ReactNode; badge?: React.ReactNode }[] = [
  { href: '/', label: 'Dashboard', icon: <LayoutDashboardIcon /> },
  { href: '/analytics', label: 'Relatório', icon: <BarChart3Icon /> },
  { href: '/vehicles', label: 'Pátio', icon: <WarehouseIcon /> },
  { href: '/leads', label: 'Leads', icon: <UsersIcon />, badge: <LeadBadge /> },
  { href: '/credits', label: 'Créditos IA', icon: <SparklesIcon /> },
  { href: '/finance', label: 'Financeiro', icon: <ReceiptTextIcon /> },
]

export default function Sidebar() {
  const { tenant } = useTenant()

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
          {links.map(({ href, label, icon, badge }) => (
            <div key={href} className="flex items-center">
              <Button
                href={href}
                icon={icon}
                align="left"
                variant="ghost"
                className="flex-1"
              >
                {label}
              </Button>
              {badge}
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2 justify-end pt-2">
          <Button
            href="/settings"
            icon={<SettingsIcon />}
            variant="ghost"
            align="left"
          >
            Configurações
          </Button>
          <a
            href={`${(process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000').includes('localhost') ? 'http://ajuda.localhost:3000' : 'https://ajuda.controle.autos'}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-medium rounded-full transition-colors px-4 py-2 text-base justify-start bg-transparent text-white hover:bg-slate-100 hover:text-nocturne-800"
          >
            <CircleQuestionMarkIcon />
            Central de ajuda
          </a>
          <Button
            href="/support"
            icon={<LifeBuoyIcon />}
            variant="ghost"
            align="left"
          >
            Suporte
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
        {tenant.planTier !== 'turbo' && (
          <div className="flex flex-col gap-6 rounded-3xl p-6 bg-nocturne-800">
            <div className="flex flex-col gap-2">
              <h3 className="font-bold text-xl">Seja Turbo</h3>
              <p className="text-sm">
                Contrate o plano Turbo e tenha mais benefícios
              </p>
            </div>
            <Button className="w-full" variant="secondary" href="/settings">
              Saiba mais
            </Button>
          </div>
        )}
        <div className="text-center">
          <span className="">v.0.0.1.a</span>
        </div>
      </div>
    </aside>
  )
}
