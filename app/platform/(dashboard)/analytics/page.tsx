import { getAnalyticsData } from './actions'
import AnalyticsClient from './analytics-client'

export default async function AnalyticsPage() {
  const data = await getAnalyticsData(7)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Relatório</h1>
      <AnalyticsClient initialData={data} initialPeriod={7} />
    </div>
  )
}
