import { db } from '@/db'
import { vehicles, analyticsEvents } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { getAnalyticsData } from './analytics/actions'
import { getTenantCustomDomain, getStorefrontUrl } from '@/lib/tenant/public-url'
import { eq, and, sql, gte, isNotNull } from 'drizzle-orm'
import {
  CheckCircle2,
  Circle,
  Eye,
  Car,
  ExternalLink,
  MessageCircle,
  UserPlus,
  TrendingUp,
} from 'lucide-react'
import Button from '@/app/components/button'
import Link from 'next/link'
import UpgradeBanner from '@/app/components/upgrade-banner'
import FirstVehicleBanner from '@/app/components/first-vehicle-banner'
import CompleteProfileBanner from '@/app/components/complete-profile-banner'
import type { TenantConfig } from '@/types'

export default async function DashboardPage() {
  const { tenant } = await getTenant()

  const [data, vehicleStats, storefrontUrl, customDomain] = await Promise.all([
    getAnalyticsData(7),
    getVehicleStats(tenant.id),
    getStorefrontUrl(tenant),
    getTenantCustomDomain(tenant.id),
  ])

  const s = data.summary
  const launch = buildLaunchReadiness({
    tenant,
    vehicleCount: vehicleStats.total,
    storefrontUrl,
    customDomain,
  })

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <UpgradeBanner />
      <FirstVehicleBanner />
      <CompleteProfileBanner />
      <h1 className="text-xl font-semibold">Início</h1>

      <section className="rounded-xl border border-white/10 bg-white/5 p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Checklist de lancamento</h2>
            <p className="mt-1 text-sm text-white/45">
              {launch.completed}/{launch.items.length} etapas prontas para publicar sua vitrine.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={storefrontUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-sm text-white/70 hover:bg-white/5"
            >
              <ExternalLink className="h-4 w-4" />
              Abrir vitrine
            </a>
            <Button href={launch.next.href} size="sm">
              {launch.next.action}
            </Button>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {launch.items.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-start gap-3 rounded-lg border border-white/10 bg-nocturne-950/60 p-3 hover:bg-white/5"
            >
              {item.done ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-400" />
              ) : (
                <Circle className="mt-0.5 h-5 w-5 shrink-0 text-white/25" />
              )}
              <span>
                <span className="block text-sm font-medium">{item.label}</span>
                <span className="mt-0.5 block text-xs text-white/40">{item.detail}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Analytics summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card icon={<Eye className="w-5 h-5 text-blue-400" />} label="Visitas à unidade" value={s.storeViews} />
        <Card icon={<Car className="w-5 h-5 text-green-400" />} label="Veículos vistos" value={s.vehicleViews} />
        <Card icon={<MessageCircle className="w-5 h-5 text-emerald-400" />} label="Cliques WhatsApp" value={s.whatsappClicks} />
        <Card icon={<UserPlus className="w-5 h-5 text-purple-400" />} label="Leads recebidos" value={s.leadSubmissions} />
      </div>

      <p className="text-sm text-white/40">Últimos 7 dias</p>

      {/* Vehicle section */}
      {vehicleStats.total > 0 ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">
              Seus veículos ({vehicleStats.total})
            </h2>
            <Button href="/vehicles" variant="outline" size="sm">
              Ver todos
            </Button>
          </div>

          {vehicleStats.topViewed.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-white/50 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" /> Mais vistos nos últimos 7 dias
              </p>
              <div className="flex flex-col gap-1">
                {vehicleStats.topViewed.map((v, i) => (
                  <Link
                    key={v.vehicleId}
                    href={`/vehicles/${v.vehicleId}`}
                    className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-2.5 hover:bg-white/8 transition-colors"
                  >
                    <span className="text-sm">
                      <span className="text-white/40 mr-2">{i + 1}.</span>
                      {v.title}
                    </span>
                    <span className="text-xs text-white/40">
                      {v.views} {v.views === 1 ? 'visita' : 'visitas'}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 bg-white/5 rounded-xl p-8 text-center">
          <Car className="w-10 h-10 text-white/20" />
          <div>
            <h2 className="text-lg font-medium">Nenhum veículo cadastrado</h2>
            <p className="text-sm text-white/50 mt-1">
              Cadastre seu primeiro veículo para começar a receber visitas e leads.
            </p>
          </div>
          <Button href="/vehicles/new">Cadastrar veículo</Button>
        </div>
      )}

      <Button href="/analytics" variant="outline" size="sm" className="self-start">
        Ver relatório completo
      </Button>
    </div>
  )
}

function buildLaunchReadiness({
  tenant,
  vehicleCount,
  storefrontUrl,
  customDomain,
}: {
  tenant: Awaited<ReturnType<typeof getTenant>>['tenant']
  vehicleCount: number
  storefrontUrl: string
  customDomain: string | null
}) {
  const config = (tenant.config as TenantConfig) ?? {}
  const hasTracking = Boolean(config.gtmId || config.gaId || config.metaPixelId)
  const hasContact = Boolean(tenant.phoneWhatsapp || tenant.email)
  const isBillable = tenant.subscriptionStatus !== 'canceled'
  const feedUrl = `${storefrontUrl.replace(/\/$/, '')}/api/feed/${tenant.slug}`

  const items = [
    {
      label: 'Perfil comercial',
      detail: hasContact ? 'Contato publico configurado' : 'Adicione WhatsApp ou email',
      done: hasContact && Boolean(tenant.businessName),
      href: '/settings?tab=loja',
      action: 'Completar perfil',
    },
    {
      label: 'Primeiro veiculo',
      detail: vehicleCount > 0 ? `${vehicleCount} veiculos cadastrados` : 'Cadastre o primeiro estoque',
      done: vehicleCount > 0,
      href: '/vehicles/new',
      action: 'Cadastrar veiculo',
    },
    {
      label: 'Vitrine publica',
      detail: storefrontUrl,
      done: Boolean(tenant.slug),
      href: '/settings?tab=loja',
      action: 'Revisar vitrine',
    },
    {
      label: 'Dominio e feed',
      detail: customDomain ? `Dominio ativo: ${customDomain}` : `Feed XML: ${feedUrl}`,
      done: Boolean(customDomain) || vehicleCount > 0,
      href: '/settings?tab=dominio',
      action: 'Ver integracoes',
    },
    {
      label: 'Assinatura',
      detail: tenant.subscriptionStatus,
      done: isBillable,
      href: '/settings?tab=assinatura',
      action: 'Ver assinatura',
    },
    {
      label: 'Tags e consentimento',
      detail: hasTracking ? 'Tags configuradas com banner de consentimento' : 'Opcional para campanhas',
      done: hasTracking,
      href: '/settings?tab=integracoes',
      action: 'Configurar tags',
    },
  ]

  const next = items.find((item) => !item.done) ?? {
    href: '/vehicles',
    action: 'Gerenciar estoque',
  }

  return {
    completed: items.filter((item) => item.done).length,
    items,
    next,
  }
}

function Card({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 bg-white/5 rounded-xl p-4">
      <span className="text-xs text-white/40">{label}</span>
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-2xl font-bold">{value.toLocaleString('pt-BR')}</span>
      </div>
    </div>
  )
}

async function getVehicleStats(tenantId: string) {
  const cutoff = new Date(Date.now() - 7 * 86_400_000)

  const [countResult, topViewed] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(vehicles)
      .where(eq(vehicles.tenantId, tenantId)),

    db
      .select({
        vehicleId: analyticsEvents.vehicleId,
        title: vehicles.title,
        views: sql<number>`count(*)::int`,
      })
      .from(analyticsEvents)
      .innerJoin(vehicles, eq(analyticsEvents.vehicleId, vehicles.id))
      .where(
        and(
          eq(analyticsEvents.tenantId, tenantId),
          eq(analyticsEvents.eventType, 'vehicle_view'),
          isNotNull(analyticsEvents.vehicleId),
          gte(analyticsEvents.createdAt, cutoff),
        ),
      )
      .groupBy(analyticsEvents.vehicleId, vehicles.title)
      .orderBy(sql`count(*) desc`)
      .limit(3),
  ])

  return {
    total: countResult[0]?.count ?? 0,
    topViewed: topViewed as { vehicleId: string; title: string; views: number }[],
  }
}
