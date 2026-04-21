'use client'

import { ChevronDownIcon, ExternalLinkIcon, LogOutIcon, UserRoundIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import NotificationDropdown from './notification-dropdown'
import { useTenant } from '@/lib/contexts/tenant-context'
import { buildStorefrontUrl } from '@/lib/tenant/url-builder'
import { Button } from '@/app/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu'
import { signOut } from '@/app/platform/(dashboard)/actions'

export const routeTitles: Record<string, string> = {
  '/': 'Início',
  '/analytics': 'Relatório',
  '/vehicles': 'Pátio',
  '/vehicles/new': 'Novo veículo',
  '/leads': 'Leads',
  '/credits': 'Créditos IA',
  '/finance': 'Financeiro',
  '/settings': 'Configurações',
  '/support': 'Suporte',
  '/profile': 'Minha conta',
}

export default function DashBoardHeader() {
  const pathname = usePathname()
  const { user, tenant, customDomain } = useTenant()
  const title = routeTitles[pathname] ?? 'Dashboard'

  const storeUrl = buildStorefrontUrl({ customDomain, slug: tenant.slug })

  const initials = user.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?'

  return (
    <header className="flex flex-col gap-3 rounded-lg border border-border bg-card px-4 py-3 text-card-foreground shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground lg:hidden">
          controle.autos
        </p>
        <h1 className="truncate text-xl font-semibold">{title}</h1>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="max-sm:flex-1"
        >
          <a href={storeUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLinkIcon className="size-3.5" />
            Ver vitrine
          </a>
        </Button>
        <NotificationDropdown />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center justify-end gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent hover:text-accent-foreground sm:flex-none"
            >
              {user.image ? (
                <div className="size-9 shrink-0 overflow-hidden rounded-full">
                  <Image
                    src={user.image}
                    alt={user.name}
                    width={36}
                    height={36}
                  />
                </div>
              ) : (
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                  {initials}
                </div>
              )}
              <span className="max-w-36 truncate text-sm">{user.name || user.email}</span>
              <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <span className="block truncate text-foreground">
                {user.name || 'Minha conta'}
              </span>
              <span className="block truncate font-normal">{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profile">
                <UserRoundIcon className="size-4" />
                Minha conta
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <form action={signOut}>
              <DropdownMenuItem asChild variant="destructive">
                <button type="submit" className="w-full">
                  <LogOutIcon className="size-4" />
                  Sair
                </button>
              </DropdownMenuItem>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
