'use client'

import Image from 'next/image'
import Button from '@/app/components/button'
import {
  LayoutDashboardIcon,
  StoreIcon,
  MailIcon,
  SparklesIcon,
  ArrowLeftIcon,
  LogOutIcon,
} from 'lucide-react'
import { signOut } from '@/app/platform/(dashboard)/actions'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils/cn'

const links = [
  { href: '/admin', label: 'Visao geral', icon: <LayoutDashboardIcon /> },
  { href: '/admin/tenants', label: 'Unidades', icon: <StoreIcon /> },
  { href: '/admin/ai', label: 'IA', icon: <SparklesIcon /> },
  { href: '/admin/newsletters', label: 'Newsletters', icon: <MailIcon /> },
]

export default function AdminSidebar() {
  const pathname = usePathname()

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
            {links.map(({ href, label, icon }) => (
              <Button
                key={href}
                href={href}
                icon={icon}
                align="left"
                variant="ghost"
                className={cn(
                  'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  isActive(pathname, href) &&
                    'bg-sidebar-accent text-sidebar-accent-foreground',
                )}
              >
                {label}
              </Button>
            ))}
          </div>
          <div className="flex flex-col gap-1 pt-3">
            <Button
              href="/"
              icon={<ArrowLeftIcon />}
              variant="ghost"
              align="left"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              Voltar ao dashboard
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

        <div className="text-center">
          <span className="text-xs text-muted-foreground">Admin Panel v1.0</span>
        </div>
      </aside>

      <nav className="fixed inset-x-3 bottom-3 z-40 rounded-lg border border-sidebar-border bg-sidebar/95 p-1.5 text-sidebar-foreground shadow-lg backdrop-blur lg:hidden">
        <div className="grid grid-cols-4 gap-1">
          {links.map(({ href, label, icon }) => (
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
