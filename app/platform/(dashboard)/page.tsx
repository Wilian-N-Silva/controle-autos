import { getAnalyticsData } from './analytics/actions'
import { Eye, Car, MessageCircle, UserPlus } from 'lucide-react'
import Button from '@/app/components/button'

export default async function DashboardPage() {
  const data = await getAnalyticsData(7)
  const s = data.summary

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <h1 className="text-xl font-semibold">Início</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card icon={<Eye className="w-5 h-5 text-blue-400" />} label="Visitas à loja" value={s.storeViews} />
        <Card icon={<Car className="w-5 h-5 text-green-400" />} label="Veículos vistos" value={s.vehicleViews} />
        <Card icon={<MessageCircle className="w-5 h-5 text-emerald-400" />} label="Cliques WhatsApp" value={s.whatsappClicks} />
        <Card icon={<UserPlus className="w-5 h-5 text-purple-400" />} label="Leads recebidos" value={s.leadSubmissions} />
      </div>

      <p className="text-sm text-white/40">Últimos 7 dias</p>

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
