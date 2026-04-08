import { getCreditHistory, getCreditUsageChart } from './actions'
import { getCreditBalance } from '../vehicles/actions-ai'
import { getTenant } from '@/lib/auth/get-tenant'
import { Sparkles } from 'lucide-react'
import CreditChart from './credit-chart'
import TopupSection from './topup-section'

const OPERATION_LABELS: Record<string, string> = {
  monthly_renewal: 'Renovação mensal',
  ai_description: 'Descrição com IA',
  ai_post: 'Texto de post com IA',
  topup_purchase: 'Recarga de créditos',
  manual_adjustment: 'Ajuste manual',
}

export default async function CreditsPage() {
  const [balance, history, chartData, { tenant }] = await Promise.all([
    getCreditBalance(),
    getCreditHistory(),
    getCreditUsageChart(),
    getTenant(),
  ])

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <h1 className="text-xl font-semibold">Créditos de IA</h1>

      {/* Balance cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="flex flex-col gap-1 bg-white/5 rounded-xl p-4">
          <span className="text-xs text-white/40">Total disponível</span>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span className="text-2xl font-bold">{balance.total}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1 bg-white/5 rounded-xl p-4">
          <span className="text-xs text-white/40">Mensal</span>
          <span className="text-2xl font-bold">{balance.monthly}</span>
        </div>
        <div className="flex flex-col gap-1 bg-white/5 rounded-xl p-4">
          <span className="text-xs text-white/40">Avulso</span>
          <span className="text-2xl font-bold">{balance.topup}</span>
        </div>
      </div>

      {/* Top-up purchase */}
      <div className="flex flex-col gap-2">
        <h2 className="text-sm text-white/40">Comprar créditos</h2>
        <TopupSection planTier={tenant.planTier} />
      </div>

      {/* Usage chart */}
      <div className="flex flex-col gap-2">
        <h2 className="text-sm text-white/40">Consumo (últimos 30 dias)</h2>
        <CreditChart data={chartData} />
      </div>

      {/* History table */}
      <div className="flex flex-col gap-2">
        <h2 className="text-sm text-white/40">Histórico de uso</h2>
        {history.length === 0 ? (
          <p className="text-sm text-white/30 italic">
            Nenhuma movimentação registrada.
          </p>
        ) : (
          <div className="border border-white/10 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-white/40 text-xs">
                  <th className="text-left px-4 py-2 font-medium">Data</th>
                  <th className="text-left px-4 py-2 font-medium">Operação</th>
                  <th className="text-left px-4 py-2 font-medium">Descrição</th>
                  <th className="text-right px-4 py-2 font-medium">Créditos</th>
                  <th className="text-right px-4 py-2 font-medium">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-b border-white/5 last:border-0"
                  >
                    <td className="px-4 py-2 text-white/60">
                      {new Date(entry.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-2">
                      {OPERATION_LABELS[entry.operationType] ??
                        entry.operationType}
                    </td>
                    <td className="px-4 py-2 text-white/60">
                      {entry.description ?? '—'}
                    </td>
                    <td
                      className={`px-4 py-2 text-right font-medium ${
                        entry.amount > 0 ? 'text-green-400' : 'text-red-400'
                      }`}
                    >
                      {entry.amount > 0 ? '+' : ''}
                      {entry.amount}
                    </td>
                    <td className="px-4 py-2 text-right text-white/60">
                      {entry.balanceAfter}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
