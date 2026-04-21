import { notFound } from 'next/navigation'
import { Inter } from 'next/font/google'
import { getTenantBySlug, getTenantStorefrontStatus } from './actions'
import StoreUnavailable from './store-unavailable'
import ConsentTracking from './consent-tracking'
import type { TenantConfig } from '@/types/tenant-config'
import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { buildStorefrontThemeStyle } from '@/lib/storefront/theme'
import { StorefrontFooter, StorefrontHeader } from '@/app/components/storefront/storefront-chrome'
import '../../globals.css'

const inter = Inter({ subsets: ['latin'] })

type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const tenant = await getTenantBySlug(slug)
  if (!tenant) return {}

  const location = tenant.addressCity
    ? ` em ${tenant.addressCity}/${tenant.addressState}`
    : ''
  const description = `${tenant.businessName}${location} — Veículos novos e seminovos`

  return {
    title: {
      default: `${tenant.businessName}${location}`,
      template: `%s | ${tenant.businessName}`,
    },
    description,
    ...(tenant.faviconUrl
      ? { icons: { icon: tenant.faviconUrl } }
      : {}),
    openGraph: {
      title: `${tenant.businessName}${location}`,
      description,
      ...(tenant.logoUrl ? { images: [tenant.logoUrl] } : {}),
    },
  }
}

export default async function TenantLayout({ children, params }: LayoutProps) {
  const { slug } = await params
  const result = await getTenantStorefrontStatus(slug)

  if (!result) notFound()

  const { tenant, status } = result

  if (status === 'unavailable') {
    return (
      <html lang="pt-BR">
        <body className={`${inter.className} min-h-screen bg-white text-gray-900`}>
          <StoreUnavailable businessName={tenant.businessName} />
        </body>
      </html>
    )
  }

  const primaryColor = tenant.primaryColor || '#2563eb'
  const config = (tenant.config as TenantConfig) ?? {}
  const storefrontTenant = {
    slug: tenant.slug,
    businessName: tenant.businessName,
    logoUrl: tenant.logoUrl,
    primaryColor,
    phoneWhatsapp: tenant.phoneWhatsapp,
    email: tenant.email,
    addressStreet: tenant.addressStreet,
    addressNumber: tenant.addressNumber,
    addressCity: tenant.addressCity,
    addressState: tenant.addressState,
  }

  return (
    <html lang="pt-BR">
      <body
        className={`${inter.className} min-h-screen bg-[#f5f6f8] text-zinc-950`}
        style={buildStorefrontThemeStyle(primaryColor) as CSSProperties}
      >
      <ConsentTracking config={config} />
      <StorefrontHeader tenant={storefrontTenant} />

      <main>{children}</main>

      <StorefrontFooter tenant={storefrontTenant} />
      </body>
    </html>
  )
}
