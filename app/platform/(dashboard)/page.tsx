import { db } from '@/db'
import { vehicles, analyticsEvents } from '@/db/schema'
import { getTenant } from '@/lib/auth/get-tenant'
import { getAnalyticsData } from './analytics/actions'
import { eq, and, sql, gte, isNotNull } from 'drizzle-orm'
import { Eye, Car, MessageCircle, UserPlus, TrendingUp } from 'lucide-react'
import Button from '@/app/components/button'
import Link from 'next/link'
import UpgradeBanner from '@/app/components/upgrade-banner'
import FirstVehicleBanner from '@/app/components/first-vehicle-banner'
import CompleteProfileBanner from '@/app/components/complete-profile-banner'

export default async function DashboardPage() {
  const { tenant } = await getTenant()

  const [data, vehicleStats] = await Promise.all([
    getAnalyticsData(7),
    getVehicleStats(tenant.id),
  ])

  const s = data.summary

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <UpgradeBanner />
      <FirstVehicleBanner />
      <CompleteProfileBanner />
      <h1 className="text-xl font-semibold">Início</h1>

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
