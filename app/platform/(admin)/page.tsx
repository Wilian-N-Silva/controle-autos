import { db } from '@/db'
import { tenants, vehicles, leads, user } from '@/db/schema'
import { sql, eq, gte, and } from 'drizzle-orm'
import {
  StoreIcon,
  CarIcon,
  UsersIcon,
  UserPlusIcon,
  CreditCardIcon,
} from 'lucide-react'

export default async function AdminOverviewPage() {
  const now = new Date()
  const sevenDaysAgo = new Date(now.getTime() - 7 * 86_400_000)
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86_400_000)

  const [
    tenantsByPlan,
    tenantsByStatus,
    totalVehicles,
    leadsLast7,
    leadsLast30,
    signupsLast7,
    signupsLast30,
  ] = await Promise.all([
    db
      .select({
        planTier: tenants.planTier,
        count: sql<number>`count(*)::int`,
      })
      .from(tenants)
      .groupBy(tenants.planTier),

    db
      .select({
        status: tenants.subscriptionStatus,
        count: sql<number>`count(*)::int`,
      })
      .from(tenants)
      .groupBy(tenants.subscriptionStatus),

    db
      .select({ count: sql<number>`count(*)::int` })
      .from(vehicles),

    db
      .select({ count: sql<number>`count(*)::int` })
      .from(leads)
      .where(gte(leads.createdAt, sevenDaysAgo)),

    db
      .select({ count: sql<number>`count(*)::int` })
      .from(leads)
      .where(gte(leads.createdAt, thirtyDaysAgo)),

    db
      .select({ count: sql<number>`count(*)::int` })
      .from(tenants)
      .where(gte(tenants.createdAt, sevenDaysAgo)),

    db
      .select({ count: sql<number>`count(*)::int` })
      .from(tenants)
      .where(gte(tenants.createdAt, thirtyDaysAgo)),
  ])

  const planMap = Object.fromEntries(
    tenantsByPlan.map((r) => [r.planTier, r.count]),
  )
  const statusMap = Object.fromEntries(
    tenantsByStatus.map((r) => [r.status, r.count]),
  )
  const totalTenants = tenantsByPlan.reduce((s, r) => s + r.count, 0)

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <h1 className="text-xl font-semibold">Visão geral</h1>

      {/* Top-line stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<StoreIcon className="w-5 h-5 text-blue-400" />}
          label="Unidades"
          value={totalTenants}
        />
        <StatCard
          icon={<CarIcon className="w-5 h-5 text-green-400" />}
          label="Veículos"
          value={totalVehicles[0]?.count ?? 0}
        />
        <StatCard
          icon={<UsersIcon className="w-5 h-5 text-purple-400" />}
          label="Leads (7d)"
          value={leadsLast7[0]?.count ?? 0}
        />
        <StatCard
          icon={<UserPlusIcon className="w-5 h-5 text-emerald-400" />}
          label="Novos cadastros (7d)"
          value={signupsLast7[0]?.count ?? 0}
        />
      </div>

      {/* Breakdown sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* By plan tier */}
        <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-medium text-white/60">
            Unidades por plano
          </h2>
          <div className="flex flex-col gap-2">
            <PlanRow label="Test-drive" count={planMap.test_drive ?? 0} color="bg-yellow-500" />
            <PlanRow label="Start" count={planMap.start ?? 0} color="bg-blue-500" />
            <PlanRow label="Turbo" count={planMap.turbo ?? 0} color="bg-emerald-500" />
          </div>
        </div>

        {/* By subscription status */}
        <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-medium text-white/60">
            Status de assinatura
          </h2>
          <div className="flex flex-col gap-2">
            <PlanRow label="Trialing" count={statusMap.trialing ?? 0} color="bg-yellow-500" />
            <PlanRow label="Pending" count={statusMap.pending ?? 0} color="bg-orange-500" />
            <PlanRow label="Active" count={statusMap.active ?? 0} color="bg-green-500" />
            <PlanRow label="Past due" count={statusMap.past_due ?? 0} color="bg-red-500" />
            <PlanRow label="Canceled" count={statusMap.canceled ?? 0} color="bg-white/30" />
          </div>
        </div>

        {/* Leads */}
        <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-medium text-white/60">Leads</h2>
          <div className="flex gap-8">
            <div>
              <p className="text-2xl font-bold">{leadsLast7[0]?.count ?? 0}</p>
              <p className="text-xs text-white/40">Últimos 7 dias</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{leadsLast30[0]?.count ?? 0}</p>
              <p className="text-xs text-white/40">Últimos 30 dias</p>
            </div>
          </div>
        </div>

        {/* Signups */}
        <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-medium text-white/60">Novos cadastros</h2>
          <div className="flex gap-8">
            <div>
              <p className="text-2xl font-bold">{signupsLast7[0]?.count ?? 0}</p>
              <p className="text-xs text-white/40">Últimos 7 dias</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{signupsLast30[0]?.count ?? 0}</p>
              <p className="text-xs text-white/40">Últimos 30 dias</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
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
    <div className="flex flex-col gap-1 bg-white/5 rounded-xl p-4">
      <span className="text-xs text-white/40">{label}</span>
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-2xl font-bold">
          {value.toLocaleString('pt-BR')}
        </span>
      </div>
    </div>
  )
}

function PlanRow({
  label,
  count,
  color,
}: {
  label: string
  count: number
  color: string
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
        <span className="text-sm">{label}</span>
      </div>
      <span className="text-sm font-medium">{count}</span>
    </div>
  )
}
