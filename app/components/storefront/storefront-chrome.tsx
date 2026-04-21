'use client'

import Link from 'next/link'
import {
  ArrowUpRightIcon,
  MessageCircleIcon,
} from 'lucide-react'
import type { StorefrontTenant } from './types'
import {
  cleanBrazilPhone,
  formatShortPhone,
  formatStorefrontLocation,
} from './format'

type StorefrontHeaderProps = {
  tenant: StorefrontTenant
  homeHref?: string
}

export function StorefrontHeader({
  tenant,
  homeHref = '/',
}: StorefrontHeaderProps) {
  const inventoryHref = homeHref === '#' ? '#estoque' : `${homeHref}#estoque`
  const whatsappHref = tenant.phoneWhatsapp
    ? `https://wa.me/55${cleanBrazilPhone(tenant.phoneWhatsapp)}`
    : null

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href={homeHref} className="flex min-w-0 items-center gap-3">
          {tenant.logoUrl ? (
            <span className="flex h-12 w-40 items-center justify-start">
              <img
                src={tenant.logoUrl}
                alt={tenant.businessName}
                className="max-h-12 max-w-40 object-contain"
              />
            </span>
          ) : null}
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-zinc-950 sm:text-base">
              {tenant.businessName}
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          <Link
            href={inventoryHref}
            className="hidden rounded-md px-3 py-2 font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 sm:inline-flex"
          >
            Estoque
          </Link>
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--tenant-primary)] px-4 text-sm font-semibold text-[var(--tenant-on-primary)] transition-colors hover:bg-[var(--tenant-primary-hover)] hover:text-[var(--tenant-on-primary-hover)]"
            >
              <MessageCircleIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Atendimento</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>
          )}
        </nav>
      </div>
    </header>
  )
}

export function StorefrontFooter({ tenant }: { tenant: StorefrontTenant }) {
  const location = formatStorefrontLocation(
    tenant.addressCity,
    tenant.addressState,
  )

  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-sm text-zinc-500 sm:px-6 md:grid-cols-[1fr_auto] md:items-center">
        <div className="min-w-0">
          <div className="min-w-0">
            <p className="font-semibold text-zinc-950">{tenant.businessName}</p>
            <p className="mt-1">
              {[location, tenant.phoneWhatsapp && formatShortPhone(tenant.phoneWhatsapp)]
                .filter(Boolean)
                .join(' | ')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a
            href="https://controle.autos/legal/politica-de-privacidade"
            className="transition-colors hover:text-zinc-950"
          >
            Privacidade
          </a>
          <a
            href="https://controle.autos"
            className="inline-flex items-center gap-1 transition-colors hover:text-zinc-950"
          >
            controle.autos
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
          <span>&copy; {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  )
}
