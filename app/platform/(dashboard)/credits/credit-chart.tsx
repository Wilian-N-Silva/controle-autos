'use client'

import type { DailyUsage } from './actions'

const OPERATION_COLORS: Record<string, string> = {
  ai_description: '#3b82f6', // blue
  ai_post: '#8b5cf6', // purple
}

const OPERATION_LABELS: Record<string, string> = {
  ai_description: 'Descrição IA',
  ai_post: 'Post IA',
}

export default function CreditChart({ data }: { data: DailyUsage[] }) {
  const maxValue = Math.max(...data.map((d) => d.total), 1)
  const chartHeight = 160
  const barWidth = 100 / data.length

  // Collect all operation types present
  const allTypes = new Set<string>()
  for (const d of data) {
    for (const t of Object.keys(d.byType)) allTypes.add(t)
  }
  const types = Array.from(allTypes)

  const totalUsed = data.reduce((sum, d) => sum + d.total, 0)

  if (totalUsed === 0) {
    return (
      <div className="bg-white/5 rounded-xl p-6 text-center">
        <p className="text-sm text-white/30">
          Nenhum crédito consumido nos últimos 30 dias.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white/5 rounded-xl p-4">
        {/* SVG bar chart */}
        <svg
          viewBox={`0 0 ${data.length * 20} ${chartHeight + 20}`}
          className="w-full h-40"
          preserveAspectRatio="none"
        >
          {data.map((day, i) => {
            const x = i * 20
            let yOffset = 0

            return (
              <g key={day.date}>
                {types.map((type) => {
                  const value = day.byType[type] ?? 0
                  if (value === 0) return null
                  const height = (value / maxValue) * chartHeight
                  const y = chartHeight - yOffset - height
                  yOffset += height

                  return (
                    <rect
                      key={type}
                      x={x + 2}
                      y={y}
                      width={16}
                      height={height}
                      rx={2}
                      fill={OPERATION_COLORS[type] ?? '#6b7280'}
                      opacity={0.8}
                    >
                      <title>
                        {day.date}: {OPERATION_LABELS[type] ?? type} ({value})
                      </title>
                    </rect>
                  )
                })}
                {/* Date label every 7 days */}
                {i % 7 === 0 && (
                  <text
                    x={x + 10}
                    y={chartHeight + 14}
                    textAnchor="middle"
                    className="fill-white/30"
                    fontSize="8"
                  >
                    {new Date(day.date).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                    })}
                  </text>
                )}
              </g>
            )
          })}
        </svg>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-3">
          {types.map((type) => (
            <div key={type} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: OPERATION_COLORS[type] ?? '#6b7280' }}
              />
              <span className="text-xs text-white/50">
                {OPERATION_LABELS[type] ?? type}
              </span>
            </div>
          ))}
          <span className="text-xs text-white/30 ml-auto">
            Total: {totalUsed} crédito{totalUsed !== 1 ? 's' : ''} (30 dias)
          </span>
        </div>
      </div>

      {/* Breakdown by type */}
      <div className="grid grid-cols-2 gap-3">
        {types.map((type) => {
          const typeTotal = data.reduce(
            (sum, d) => sum + (d.byType[type] ?? 0),
            0,
          )
          return (
            <div
              key={type}
              className="flex items-center gap-3 bg-white/5 rounded-lg p-3"
            >
              <div
                className="w-2 h-8 rounded-full"
                style={{ backgroundColor: OPERATION_COLORS[type] ?? '#6b7280' }}
              />
              <div>
                <p className="text-sm font-medium">
                  {OPERATION_LABELS[type] ?? type}
                </p>
                <p className="text-xs text-white/40">
                  {typeTotal} crédito{typeTotal !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
