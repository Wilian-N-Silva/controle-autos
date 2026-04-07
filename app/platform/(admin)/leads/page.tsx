import { db } from '@/db'
import { leads, tenants } from '@/db/schema'
import { sql, eq, desc } from 'drizzle-orm'
import { requireAdmin } from '@/lib/auth/require-admin'

const statusBadge: Record<string, { label: string; className: string }> = {
  new: { label: 'Novo', className: 'bg-blue-600/20 text-blue-400' },
  in_progress: { label: 'Em andamento', className: 'bg-yellow-600/20 text-yellow-400' },
  converted: { label: 'Convertido', className: 'bg-green-600/20 text-green-400' },
  lost: { label: 'Perdido', className: 'bg-red-600/20 text-red-400' },
}

export default async function AdminLeadsPage() {
  await requireAdmin()

  const [byStatus, recentLeads] = await Promise.all([
    db
      .select({
        status: leads.status,
        count: sql<number>`count(*)::int`,
      })
      .from(leads)
      .groupBy(leads.status),

    db
      .select({
        id: leads.id,
        name: leads.name,
        phone: leads.phone,
        status: leads.status,
        source: leads.source,
        tenantName: tenants.businessName,
        tenantSlug: tenants.slug,
        createdAt: leads.createdAt,
      })
      .from(leads)
      .innerJoin(tenants, eq(leads.tenantId, tenants.id))
      .orderBy(desc(leads.createdAt))
      .limit(50),
  ])

  const statusMap = Object.fromEntries(
    byStatus.map((r) => [r.status, r.count]),
  )
  const totalLeads = byStatus.reduce((s, r) => s + r.count, 0)

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <h1 className="text-xl font-semibold">Leads ({totalLeads})</h1>

      {/* Status summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['new', 'in_progress', 'converted', 'lost'] as const).map((s) => {
          const badge = statusBadge[s]
          return (
            <div key={s} className="bg-white/5 rounded-xl p-4 flex flex-col gap-1">
              <span className="text-xs text-white/40">{badge.label}</span>
              <span className="text-2xl font-bold">
                {(statusMap[s] ?? 0).toLocaleString('pt-BR')}
              </span>
            </div>
          )
        })}
      </div>

      {/* Recent leads */}
      <h2 className="text-lg font-medium">Últimos leads</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-white/40 border-b border-white/10">
              <th className="pb-3 pr-4">Unidade</th>
              <th className="pb-3 pr-4">Nome</th>
              <th className="pb-3 pr-4">Telefone</th>
              <th className="pb-3 pr-4">Origem</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3 pr-4">Data</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {recentLeads.map((l) => {
              const badge = statusBadge[l.status] ?? {
                label: l.status,
                className: 'bg-white/10 text-white/50',
              }
              return (
                <tr key={l.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 pr-4">
                    <span className="text-white/80">{l.tenantName}</span>
                    <p className="text-xs text-white/30">{l.tenantSlug}</p>
                  </td>
                  <td className="py-3 pr-4">{l.name}</td>
                  <td className="py-3 pr-4 text-white/60">{l.phone}</td>
                  <td className="py-3 pr-4 text-white/50">{l.source}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-white/40">
                    {new Date(l.createdAt).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              )
            })}
            {recentLeads.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-white/40">
                  Nenhum lead encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
