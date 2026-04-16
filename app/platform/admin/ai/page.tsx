import { db } from '@/db'
import { aiGeneratedTexts, tenants } from '@/db/schema'
import { sql, gte, desc, eq } from 'drizzle-orm'
import {
  SparklesIcon,
  CoinsIcon,
  RefreshCwIcon,
  FileTextIcon,
  MessageSquareIcon,
} from 'lucide-react'
import {
  AI_PRICING_LAST_UPDATED,
} from '@/lib/ai/pricing'

export default async function AdminAiPage() {
  const now = new Date()
  const sevenDaysAgo = new Date(now.getTime() - 7 * 86_400_000)
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86_400_000)

  const [
    byKind7d,
    byKind30d,
    costTotals30d,
    topTenants30d,
    daily30d,
    regenerationRate30d,
    byPromptVersion30d,
    byAngle30d,
  ] = await Promise.all([
    db
      .select({
        kind: aiGeneratedTexts.kind,
        count: sql<number>`count(*)::int`,
      })
      .from(aiGeneratedTexts)
      .where(gte(aiGeneratedTexts.createdAt, sevenDaysAgo))
      .groupBy(aiGeneratedTexts.kind),

    db
      .select({
        kind: aiGeneratedTexts.kind,
        count: sql<number>`count(*)::int`,
      })
      .from(aiGeneratedTexts)
      .where(gte(aiGeneratedTexts.createdAt, thirtyDaysAgo))
      .groupBy(aiGeneratedTexts.kind),

    db
      .select({
        tokensInput: sql<number>`coalesce(sum(${aiGeneratedTexts.tokensInput}), 0)::int`,
        tokensOutput: sql<number>`coalesce(sum(${aiGeneratedTexts.tokensOutput}), 0)::int`,
        costUsd: sql<string>`coalesce(sum(${aiGeneratedTexts.costUsd}), 0)::numeric`,
      })
      .from(aiGeneratedTexts)
      .where(gte(aiGeneratedTexts.createdAt, thirtyDaysAgo)),

    db
      .select({
        tenantId: aiGeneratedTexts.tenantId,
        tenantName: tenants.businessName,
        slug: tenants.slug,
        count: sql<number>`count(*)::int`,
      })
      .from(aiGeneratedTexts)
      .innerJoin(tenants, eq(tenants.id, aiGeneratedTexts.tenantId))
      .where(gte(aiGeneratedTexts.createdAt, thirtyDaysAgo))
      .groupBy(aiGeneratedTexts.tenantId, tenants.businessName, tenants.slug)
      .orderBy(desc(sql`count(*)`))
      .limit(10),

    db.execute<{ day: string; count: number }>(sql`
      SELECT
        to_char(date_trunc('day', created_at), 'YYYY-MM-DD') AS day,
        count(*)::int AS count
      FROM ${aiGeneratedTexts}
      WHERE created_at >= ${thirtyDaysAgo.toISOString()}
      GROUP BY date_trunc('day', created_at)
      ORDER BY date_trunc('day', created_at) ASC
    `),

    db.execute<{ rate: number; total: number }>(sql`
      SELECT
        count(*)::int AS total,
        coalesce(
          sum(CASE WHEN prior IS NOT NULL AND created_at - prior < interval '24 hours' THEN 1 ELSE 0 END)::float
            / nullif(count(*), 0),
          0
        ) AS rate
      FROM (
        SELECT
          created_at,
          lag(created_at) OVER (
            PARTITION BY vehicle_id, kind
            ORDER BY created_at ASC
          ) AS prior
        FROM ${aiGeneratedTexts}
        WHERE created_at >= ${thirtyDaysAgo.toISOString()}
      ) sub
    `),

    db
      .select({
        promptVersion: aiGeneratedTexts.promptVersion,
        count: sql<number>`count(*)::int`,
      })
      .from(aiGeneratedTexts)
      .where(gte(aiGeneratedTexts.createdAt, thirtyDaysAgo))
      .groupBy(aiGeneratedTexts.promptVersion)
      .orderBy(desc(sql`count(*)`)),

    db
      .select({
        angle: aiGeneratedTexts.angle,
        count: sql<number>`count(*)::int`,
      })
      .from(aiGeneratedTexts)
      .where(gte(aiGeneratedTexts.createdAt, thirtyDaysAgo))
      .groupBy(aiGeneratedTexts.angle)
      .orderBy(desc(sql`count(*)`))
      .limit(15),
  ])

  const kindMap7d = Object.fromEntries(byKind7d.map((r) => [r.kind, r.count]))
  const kindMap30d = Object.fromEntries(byKind30d.map((r) => [r.kind, r.count]))
  const total7d = byKind7d.reduce((s, r) => s + r.count, 0)
  const total30d = byKind30d.reduce((s, r) => s + r.count, 0)

  const totals = costTotals30d[0]
  const tokensIn = totals?.tokensInput ?? 0
  const tokensOut = totals?.tokensOutput ?? 0
  const costUsd30d = Number(totals?.costUsd ?? 0)

  const regenRow = Array.isArray(regenerationRate30d)
    ? regenerationRate30d[0]
    : undefined
  const regenRate = regenRow ? Number(regenRow.rate ?? 0) : 0

  const dailyRows = Array.isArray(daily30d) ? daily30d : []
  const dailyMax = dailyRows.reduce(
    (m, r) => Math.max(m, Number(r.count)),
    0,
  )

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div className="flex items-center gap-2">
        <SparklesIcon className="w-5 h-5 text-fuchsia-400" />
        <h1 className="text-xl font-semibold">IA — Observabilidade</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<SparklesIcon className="w-5 h-5 text-fuchsia-400" />}
          label="Gerações (7d)"
          value={total7d.toLocaleString('pt-BR')}
        />
        <StatCard
          icon={<SparklesIcon className="w-5 h-5 text-fuchsia-400" />}
          label="Gerações (30d)"
          value={total30d.toLocaleString('pt-BR')}
        />
        <StatCard
          icon={<CoinsIcon className="w-5 h-5 text-amber-400" />}
          label="Custo estimado (30d)"
          value={`US$ ${costUsd30d.toFixed(2)}`}
          sub={`${(tokensIn + tokensOut).toLocaleString('pt-BR')} tokens`}
        />
        <StatCard
          icon={<RefreshCwIcon className="w-5 h-5 text-sky-400" />}
          label="Taxa de regeneração (30d)"
          value={`${(regenRate * 100).toFixed(1)}%`}
          sub="repetições em 24h"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-medium text-white/60">Por tipo (7d)</h2>
          <KindRow
            icon={<FileTextIcon className="w-4 h-4 text-emerald-400" />}
            label="Descrições"
            count={kindMap7d.description ?? 0}
          />
          <KindRow
            icon={<MessageSquareIcon className="w-4 h-4 text-blue-400" />}
            label="Posts"
            count={kindMap7d.post ?? 0}
          />
        </div>

        <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-medium text-white/60">Por tipo (30d)</h2>
          <KindRow
            icon={<FileTextIcon className="w-4 h-4 text-emerald-400" />}
            label="Descrições"
            count={kindMap30d.description ?? 0}
          />
          <KindRow
            icon={<MessageSquareIcon className="w-4 h-4 text-blue-400" />}
            label="Posts"
            count={kindMap30d.post ?? 0}
          />
        </div>
      </div>

      <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-sm font-medium text-white/60">
          Gerações por dia (últimos 30 dias)
        </h2>
        {dailyRows.length === 0 ? (
          <p className="text-xs text-white/40">Sem dados no período.</p>
        ) : (
          <div className="flex items-end gap-1 h-24">
            {dailyRows.map((r) => {
              const count = Number(r.count)
              const height = dailyMax > 0 ? (count / dailyMax) * 100 : 0
              return (
                <div
                  key={r.day}
                  className="flex-1 bg-fuchsia-400/60 hover:bg-fuchsia-400 rounded-sm transition-colors"
                  style={{ height: `${Math.max(height, 2)}%` }}
                  title={`${r.day}: ${count}`}
                />
              )
            })}
          </div>
        )}
      </div>

      <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-sm font-medium text-white/60">
          Top 10 unidades (30d)
        </h2>
        {topTenants30d.length === 0 ? (
          <p className="text-xs text-white/40">Sem dados no período.</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            {topTenants30d.map((t) => (
              <div
                key={t.tenantId}
                className="flex items-center justify-between text-sm"
              >
                <span className="truncate">
                  {t.tenantName}
                  <span className="text-white/30 text-xs ml-2">@{t.slug}</span>
                </span>
                <span className="font-medium text-white/80">{t.count}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-medium text-white/60">
            Versão do prompt (30d)
          </h2>
          {byPromptVersion30d.length === 0 ? (
            <p className="text-xs text-white/40">Sem dados.</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {byPromptVersion30d.map((r) => (
                <div
                  key={r.promptVersion ?? 'null'}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-white/70 font-mono text-xs">
                    {r.promptVersion ?? '—'}
                  </span>
                  <span className="font-medium">{r.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-medium text-white/60">
            Distribuição por ângulo (30d, top 15)
          </h2>
          {byAngle30d.length === 0 ? (
            <p className="text-xs text-white/40">Sem dados.</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {byAngle30d.map((r) => (
                <div
                  key={r.angle ?? 'null'}
                  className="flex items-center justify-between text-sm gap-2"
                >
                  <span className="text-white/70 truncate">
                    {r.angle ?? '—'}
                  </span>
                  <span className="font-medium shrink-0">{r.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="text-[10px] text-white/30 pt-2">
        Preços OpenAI consultados em {AI_PRICING_LAST_UPDATED}. Custo em USD é
        estimativa, fixado no momento de cada geração via tabela de preços em
        código.
      </p>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  sub?: string
}) {
  return (
    <div className="flex flex-col gap-1 bg-white/5 rounded-xl p-4">
      <span className="text-xs text-white/40">{label}</span>
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-2xl font-bold">{value}</span>
      </div>
      {sub && <span className="text-[10px] text-white/30">{sub}</span>}
    </div>
  )
}

function KindRow({
  icon,
  label,
  count,
}: {
  icon: React.ReactNode
  label: string
  count: number
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <span className="text-sm font-medium">
        {count.toLocaleString('pt-BR')}
      </span>
    </div>
  )
}
