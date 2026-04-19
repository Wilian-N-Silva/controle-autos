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
import type { TenantConfig } from '@/types'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/app/components/ui/card'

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
    <div className="flex w-full flex-col gap-6">
      <UpgradeBanner />

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Checklist de lancamento</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {launch.completed}/{launch.items.length} etapas prontas para
              publicar sua vitrine.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button href={storefrontUrl} external variant="outline" size="sm">
              <ExternalLink className="h-4 w-4" />
              Abrir vitrine
            </Button>
            <Button href={launch.next.href} size="sm">
              {launch.next.action}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {launch.items.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-start gap-3 rounded-lg border border-border bg-[var(--bg-sunken)] p-3 transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {item.done ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-success-fg)]" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                )}
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{item.label}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {item.detail}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Eye className="h-5 w-5 text-[var(--accent-fg)]" />}
          label="Visitas a unidade"
          value={s.storeViews}
        />
        <StatCard
          icon={<Car className="h-5 w-5 text-[var(--status-success-fg)]" />}
          label="Veiculos vistos"
          value={s.vehicleViews}
        />
        <StatCard
          icon={<MessageCircle className="h-5 w-5 text-[var(--accent-fg)]" />}
          label="Cliques WhatsApp"
          value={s.whatsappClicks}
        />
        <StatCard
          icon={<UserPlus className="h-5 w-5 text-[var(--status-info-fg)]" />}
          label="Leads recebidos"
          value={s.leadSubmissions}
        />
      </div>

      <p className="text-sm text-muted-foreground">Ultimos 7 dias</p>

      {vehicleStats.total > 0 ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-medium">
              Seus veiculos ({vehicleStats.total})
            </h2>
            <Button href="/vehicles" variant="outline" size="sm">
              Ver todos
            </Button>
          </div>

          {vehicleStats.topViewed.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4" /> Mais vistos nos ultimos 7
                dias
              </p>
              <div className="grid gap-2 lg:grid-cols-3">
                {vehicleStats.topViewed.map((v, i) => (
                  <Link
                    key={v.vehicleId}
                    href={`/vehicles/${v.vehicleId}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-2.5 transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    <span className="min-w-0 truncate text-sm">
                      <span className="mr-2 text-muted-foreground">{i + 1}.</span>
                      {v.title}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {v.views} {v.views === 1 ? 'visita' : 'visitas'}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <Card className="flex flex-col items-center gap-4 p-8 text-center">
          <Car className="h-10 w-10 text-muted-foreground" />
          <div>
            <h2 className="text-lg font-medium">Nenhum veiculo cadastrado</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Cadastre seu primeiro veiculo para comecar a receber visitas e
              leads.
            </p>
          </div>
          <Button href="/vehicles/new">Cadastrar veiculo</Button>
        </Card>
      )}

      <Button href="/analytics" variant="outline" size="sm" className="self-start">
        Ver relatorio completo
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
  const hasBranding = Boolean(tenant.logoUrl || tenant.primaryColor)
  const hasBusinessProfile = Boolean(tenant.businessName) && hasContact && hasBranding
  const isBillable = tenant.subscriptionStatus !== 'canceled'
  const feedUrl = `${storefrontUrl.replace(/\/$/, '')}/api/feed/${tenant.slug}`

  const items = [
    {
      label: 'Perfil e identidade',
      detail: hasBusinessProfile
        ? 'Nome, marca e contato configurados'
        : 'Complete nome, logo, cor e contato',
      done: hasBusinessProfile,
      href: '/settings?tab=loja',
      action: 'Completar perfil',
    },
    {
      label: 'Primeiro veiculo',
      detail:
        vehicleCount > 0
          ? `${vehicleCount} veiculos cadastrados`
          : 'Cadastre o primeiro estoque',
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
      detail: hasTracking
        ? 'Tags configuradas com banner de consentimento'
        : 'Opcional para campanhas',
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

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-1 p-4">
        <span className="text-xs text-muted-foreground">{label}</span>
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-2xl font-bold">
            {value.toLocaleString('pt-BR')}
          </span>
        </div>
      </CardContent>
    </Card>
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
    topViewed: topViewed as {
      vehicleId: string
      title: string
      views: number
    }[],
  }
}
