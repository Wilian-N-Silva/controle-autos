import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Inter } from 'next/font/google'
import { getTenantBySlug, getTenantStorefrontStatus } from './actions'
import StoreUnavailable from './store-unavailable'
import ConsentTracking from './consent-tracking'
import type { TenantConfig } from '@/types/tenant-config'
import type { Metadata } from 'next'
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

  return (
    <html lang="pt-BR">
      <body className={`${inter.className} min-h-screen bg-white text-gray-900`} style={{ '--tenant-primary': primaryColor } as React.CSSProperties}>
      <ConsentTracking config={config} />
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            {tenant.logoUrl ? (
              <img
                src={tenant.logoUrl}
                alt={tenant.businessName}
                className="h-10 max-w-40 object-contain"
              />
            ) : (
              <span
                className="text-lg font-bold"
                style={{ color: primaryColor }}
              >
                {tenant.businessName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <Link href="/" className="hidden hover:text-gray-900 sm:inline">
              Estoque
            </Link>
            {tenant.phoneWhatsapp && (
              <a
                href={`https://wa.me/55${tenant.phoneWhatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg px-3 py-2 font-medium text-white transition-colors"
                style={{ backgroundColor: primaryColor }}
              >
                WhatsApp
              </a>
            )}
            {tenant.addressCity && tenant.addressState && (
              <span>
                {tenant.addressCity}/{tenant.addressState}
              </span>
            )}
          </div>
        </div>
      </header>

      <main>{children}</main>

      {/* Footer */}
      <footer className="mt-12 border-t border-gray-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-gray-400 sm:flex-row">
          <span>&copy; {new Date().getFullYear()} {tenant.businessName}</span>
          <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <a
              href="https://controle.autos/legal/politica-de-privacidade"
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              Privacidade
            </a>
            Powered by{' '}
            <a
              href="https://controle.autos"
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              controle.autos
            </a>
          </span>
        </div>
      </footer>
      </body>
    </html>
  )
}
