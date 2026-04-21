export interface Plan {
  title: string
  eyebrow: string
  price: string
  period: string
  description: string
  billingNote?: string
  ctaLabel: string
  ctaHref: string
  featured?: boolean
  benefits: string[]
}
