import { getAnalyticsData } from './actions'
import AnalyticsClient from './analytics-client'

export default async function AnalyticsPage() {
  const data = await getAnalyticsData(7)

  return <AnalyticsClient initialData={data} initialPeriod={7} />
}
