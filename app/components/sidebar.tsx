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
import { cn } from '@/lib/utils/cn'

const links: {
  href: string
  label: string
  icon: React.ReactNode
  badge?: React.ReactNode
}[] = [
  { href: '/', label: 'Dashboard', icon: <LayoutDashboardIcon /> },
  { href: '/analytics', label: 'Relatorio', icon: <BarChart3Icon /> },
  { href: '/vehicles', label: 'Patio', icon: <WarehouseIcon /> },
  { href: '/leads', label: 'Leads', icon: <UsersIcon />, badge: <LeadBadge /> },
  { href: '/credits', label: 'Creditos IA', icon: <SparklesIcon /> },
  { href: '/finance', label: 'Financeiro', icon: <ReceiptTextIcon /> },
]

export default function Sidebar() {
  const { tenant } = useTenant()
  const pathname = usePathname()
  const helpUrl = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000').includes(
    'localhost',
  )
    ? 'http://ajuda.localhost:3000'
    : 'https://ajuda.controle.autos'

  return (
    <>
      <aside className="hidden h-dvh w-72 shrink-0 flex-col justify-between gap-8 border-r border-sidebar-border bg-sidebar px-5 py-6 text-sidebar-foreground lg:flex">
        <div>
          <Image
            className="mx-auto"
            src="/logo_controle-autos_neutral-50.svg"
            alt="controle.autos"
            width={148}
            height={48}
          />
        </div>

        <div className="flex h-full flex-col justify-between divide-y divide-sidebar-border">
          <div className="flex h-full flex-col justify-start gap-1">
            {links.map(({ href, label, icon, badge }) => (
              <div key={href} className="flex items-center">
                <Button
                  href={href}
                  icon={icon}
                  align="left"
                  variant="ghost"
                  className={cn(
                    'flex-1 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                    isActive(pathname, href) &&
                      'bg-sidebar-accent text-sidebar-accent-foreground',
                  )}
                >
                  {label}
                </Button>
                {badge}
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-1 pt-3">
            <Button
              href="/settings"
              icon={<SettingsIcon />}
              variant="ghost"
              align="left"
              className={cn(
                'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                isActive(pathname, '/settings') &&
                  'bg-sidebar-accent text-sidebar-accent-foreground',
              )}
            >
              Configuracoes
            </Button>
            <Button
              href={helpUrl}
              external
              icon={<CircleQuestionMarkIcon />}
              variant="ghost"
              align="left"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              Central de ajuda
            </Button>
            <Button
              href="/support"
              icon={<LifeBuoyIcon />}
              variant="ghost"
              align="left"
              className={cn(
                'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                isActive(pathname, '/support') &&
                  'bg-sidebar-accent text-sidebar-accent-foreground',
              )}
            >
              Suporte
            </Button>
            <Button
              onClick={signOut}
              icon={<LogOutIcon />}
              variant="ghost"
              align="left"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              Sair
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <CreditBadge />
          {tenant.planTier !== 'turbo' && (
            <div className="flex flex-col gap-4 rounded-lg border border-sidebar-border bg-sidebar-accent p-4">
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold">Seja Turbo</h3>
                <p className="text-sm text-muted-foreground">
                  Contrate o plano Turbo e tenha mais beneficios
                </p>
              </div>
              <Button className="w-full" variant="secondary" href="/settings">
                Saiba mais
              </Button>
            </div>
          )}
          <div className="text-center">
            <span className="text-xs text-muted-foreground">v.0.0.1.a</span>
          </div>
        </div>
      </aside>

      <nav className="fixed inset-x-3 bottom-3 z-40 rounded-lg border border-sidebar-border bg-sidebar/95 p-1.5 text-sidebar-foreground shadow-lg backdrop-blur lg:hidden">
        <div className="grid grid-cols-5 gap-1">
          {[
            ...links.slice(0, 4),
            { href: '/settings', label: 'Config', icon: <SettingsIcon /> },
          ].map(({ href, label, icon }) => (
            <Button
              key={href}
              href={href}
              variant="ghost"
              className={cn(
                'h-12 flex-col gap-0.5 px-1 text-[11px] text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                isActive(pathname, href) &&
                  'bg-sidebar-accent text-sidebar-accent-foreground',
              )}
            >
              <span className="[&_svg]:size-4">{icon}</span>
              <span className="max-w-full truncate">{label}</span>
            </Button>
          ))}
        </div>
      </nav>
    </>
  )
}

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}
