export type TopupPackage = {
  id: string
  credits: number
  priceInCents: number
  label: string
}

export const TOPUP_PACKAGES: TopupPackage[] = [
  { id: 'topup_10', credits: 10, priceInCents: 990, label: '10 créditos' },
  { id: 'topup_25', credits: 25, priceInCents: 1990, label: '25 créditos' },
  { id: 'topup_50', credits: 50, priceInCents: 3490, label: '50 créditos' },
]
