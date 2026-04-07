'use client'

import { useState, useTransition } from 'react'
import { getAnalyticsData } from './actions'
import type { AnalyticsData, AnalyticsPeriod } from '@/types'
import {
  Eye,
  Car,
  MessageCircle,
  Phone,
  UserPlus,
  Link2,
  Smartphone,
  Tablet,
  Monitor,
} from 'lucide-react'

const PERIODS: { value: AnalyticsPeriod; label: string }[] = [
  { value: 7, label: '7 dias' },
  { value: 30, label: '30 dias' },
  { value: 90, label: '90 dias' },
]

const DEVICE_ICONS: Record<string, React.ReactNode> = {
  mobile: <Smartphone className="w-4 h-4" />,
  tablet: <Tablet className="w-4 h-4" />,
  desktop: <Monitor className="w-4 h-4" />,
}

const DEVICE_LABELS: Record<string, string> = {
  mobile: 'Mobile',
  tablet: 'Tablet',
  desktop: 'Desktop',
}

type Props = {
  initialData: AnalyticsData
  initialPeriod: AnalyticsPeriod
}

export default function AnalyticsClient({ initialData, initialPeriod }: Props) {
  const [data, setData] = useState(initialData)
  const [period, setPeriod] = useState(initialPeriod)
  const [isPending, startTransition] = useTransition()

  function changePeriod(p: AnalyticsPeriod) {
    setPeriod(p)
    startTransition(async () => {
      const result = await getAnalyticsData(p)
      setData(result)
    })
  }

  const s = data.summary
  const totalDevices = data.deviceBreakdown.reduce((a, d) => a + d.count, 0)

  return (
    <div className={`flex flex-col gap-6 max-w-5xl ${isPending ? 'opacity-60' : ''}`}>
      {/* Period toggle */}
      <div className="flex gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            onClick={() => changePeriod(p.value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              period === p.value
                ? 'bg-blue-600 text-white'
                : 'bg-white/10 text-white/60 hover:bg-white/20'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard icon={<Eye className="w-5 h-5 text-blue-400" />} label="Visitas à unidade" value={s.storeViews} />
        <StatCard icon={<Car className="w-5 h-5 text-green-400" />} label="Veículos vistos" value={s.vehicleViews} />
        <StatCard icon={<MessageCircle className="w-5 h-5 text-emerald-400" />} label="Cliques WhatsApp" value={s.whatsappClicks} />
        <StatCard icon={<Phone className="w-5 h-5 text-sky-400" />} label="Cliques telefone" value={s.phoneClicks} />
        <StatCard icon={<UserPlus className="w-5 h-5 text-purple-400" />} label="Leads recebidos" value={s.leadSubmissions} />
        <StatCard icon={<Link2 className="w-5 h-5 text-amber-400" />} label="Links curtos" value={s.shortLinkVisits} />
      </div>

      {/* Top vehicles + Top referrers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Section title="Top veículos">
          {data.topVehicles.length === 0 ? (
            <Empty />
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {data.topVehicles.map((v, i) => (
                  <tr key={v.vehicleId} className="border-b border-white/5 last:border-0">
                    <td className="py-2 text-white/40 w-8">{i + 1}.</td>
                    <td className="py-2 truncate">{v.title}</td>
                    <td className="py-2 text-right text-white/60">{v.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>

        <Section title="Top referenciadores">
          {data.topReferrers.length === 0 ? (
            <Empty />
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {data.topReferrers.map((r) => (
                  <tr key={r.referrer} className="border-b border-white/5 last:border-0">
                    <td className="py-2 truncate">{r.referrer}</td>
                    <td className="py-2 text-right text-white/60">{r.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>
      </div>

      {/* UTM + Devices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Section title="Campanhas UTM">
          {data.utmBreakdown.length === 0 ? (
            <Empty />
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/40 text-xs">
                  <th className="text-left pb-2 font-medium">Origem</th>
                  <th className="text-left pb-2 font-medium">Campanha</th>
                  <th className="text-right pb-2 font-medium">Visitas</th>
                </tr>
              </thead>
              <tbody>
                {data.utmBreakdown.map((u, i) => (
                  <tr key={i} className="border-b border-white/5 last:border-0">
                    <td className="py-2">{u.utmSource}</td>
                    <td className="py-2 text-white/60">{u.utmCampaign ?? '—'}</td>
                    <td className="py-2 text-right text-white/60">{u.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>

        <Section title="Dispositivos">
          {data.deviceBreakdown.length === 0 ? (
            <Empty />
          ) : (
            <div className="flex flex-col gap-3">
              {data.deviceBreakdown.map((d) => {
                const pct = totalDevices > 0 ? Math.round((d.count / totalDevices) * 100) : 0
                return (
                  <div key={d.deviceType} className="flex items-center gap-3">
                    {DEVICE_ICONS[d.deviceType] ?? <Monitor className="w-4 h-4" />}
                    <span className="text-sm w-16">{DEVICE_LABELS[d.deviceType] ?? d.deviceType}</span>
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-sm text-white/60 w-12 text-right">{pct}%</span>
                  </div>
                )
              })}
            </div>
          )}
        </Section>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white/5 rounded-xl p-4 flex flex-col gap-3">
      <h3 className="text-sm text-white/40">{title}</h3>
      {children}
    </div>
  )
}

function Empty() {
  return <p className="text-sm text-white/30 italic">Nenhum dado para o período selecionado</p>
}
