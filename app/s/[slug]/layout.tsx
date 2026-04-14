import { notFound } from 'next/navigation'
import { Inter } from 'next/font/google'
import { getTenantBySlug, getTenantStorefrontStatus } from './actions'
import StoreUnavailable from './store-unavailable'
import TrackingScripts from './tracking-scripts'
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
      <head>
        <TrackingScripts config={config} />
      </head>
      <body className={`${inter.className} min-h-screen bg-white text-gray-900`} style={{ '--tenant-primary': primaryColor } as React.CSSProperties}>
      {/* GTM noscript fallback */}
      {config.gtmId && (
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${config.gtmId}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
      )}
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {tenant.logoUrl ? (
              <img
                src={tenant.logoUrl}
                alt={tenant.businessName}
                className="h-10 w-auto object-contain"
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
            {tenant.phoneWhatsapp && (
              <a
                href={`https://wa.me/55${tenant.phoneWhatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-900 transition-colors"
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
      <footer className="border-t border-gray-100 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-sm text-gray-400 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; {new Date().getFullYear()} {tenant.businessName}</span>
          <span>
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
