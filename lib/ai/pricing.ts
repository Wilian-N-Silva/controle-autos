export const AI_PRICING_LAST_UPDATED = '2026-04-16'

export const AI_PRICING: Record<
  string,
  { inputPer1M: number; outputPer1M: number }
> = {
  'gpt-4o-mini': { inputPer1M: 0.15, outputPer1M: 0.6 },
}

export function calculateCostUsd(
  model: string,
  tokensInput: number,
  tokensOutput: number,
): number | null {
  const rates = AI_PRICING[model]
  if (!rates) return null
  return (
    (tokensInput / 1_000_000) * rates.inputPer1M +
    (tokensOutput / 1_000_000) * rates.outputPer1M
  )
}
