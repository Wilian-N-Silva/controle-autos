export type HelpCategory = {
  slug: string
  label: string
  icon: string
  order: number
}

export const HELP_CATEGORIES: HelpCategory[] = [
  { slug: 'getting-started', label: 'Primeiros passos', icon: 'Rocket', order: 1 },
  { slug: 'vehicles', label: 'Veículos', icon: 'Car', order: 2 },
  { slug: 'leads', label: 'Leads', icon: 'Users', order: 3 },
  { slug: 'marketing', label: 'Marketing & IA', icon: 'Sparkles', order: 4 },
  { slug: 'settings', label: 'Configurações', icon: 'Globe', order: 5 },
  { slug: 'billing', label: 'Planos e cobrança', icon: 'CreditCard', order: 6 },
]

export function getCategoryBySlug(slug: string): HelpCategory | undefined {
  return HELP_CATEGORIES.find((c) => c.slug === slug)
}
