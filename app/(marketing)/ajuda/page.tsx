import type { Metadata } from 'next'
import Link from 'next/link'
import {
  RocketIcon,
  CarIcon,
  UsersIcon,
  SparklesIcon,
  CreditCardIcon,
  GlobeIcon,
} from 'lucide-react'
import { HELP_CATEGORIES } from '@/lib/help/categories'
import { getAllArticles } from '@/lib/help/articles'
import HelpSearch from './help-search'

export const metadata: Metadata = {
  title: 'Central de Ajuda — controle.autos',
  description:
    'Artigos, tutoriais e vídeos para usar o Controle.autos',
}

const iconMap: Record<string, React.ReactNode> = {
  Rocket: <RocketIcon className="w-6 h-6" />,
  Car: <CarIcon className="w-6 h-6" />,
  Users: <UsersIcon className="w-6 h-6" />,
  Sparkles: <SparklesIcon className="w-6 h-6" />,
  Globe: <GlobeIcon className="w-6 h-6" />,
  CreditCard: <CreditCardIcon className="w-6 h-6" />,
}

export default function HelpHomePage() {
  const allArticles = getAllArticles()

  const categoriesWithCount = HELP_CATEGORIES.map((cat) => ({
    ...cat,
    count: allArticles.filter((a) => a.category === cat.slug).length,
  }))

  const popularSlugs = [
    'getting-started/acesso-inicial',
    'vehicles/cadastrar-primeiro-veiculo',
    'billing/planos-e-precos',
  ]
  const popularArticles = popularSlugs
    .map((ref) => {
      const [cat, slug] = ref.split('/')
      return allArticles.find((a) => a.category === cat && a.slug === slug)
    })
    .filter(Boolean)

  const searchIndex = allArticles.map(
    ({ title, description, category, categoryLabel, slug }) => ({
      title,
      description,
      category,
      categoryLabel,
      slug,
    }),
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-2">Central de Ajuda</h1>
        <p className="text-white/50">
          Artigos, tutoriais e vídeos para usar o Controle.autos
        </p>
      </div>

      <HelpSearch articles={searchIndex} />

      {/* Category grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
        {categoriesWithCount.map((cat) => (
          <Link
            key={cat.slug}
            href={`/ajuda/${cat.slug}`}
            className="flex flex-col items-center gap-3 bg-white/5 hover:bg-white/10 rounded-xl p-6 text-center transition-colors"
          >
            <div className="text-blue-400">{iconMap[cat.icon]}</div>
            <h2 className="font-medium">{cat.label}</h2>
            <p className="text-xs text-white/40">
              {cat.count} {cat.count === 1 ? 'artigo' : 'artigos'}
            </p>
          </Link>
        ))}
      </div>

      {/* Popular articles */}
      {popularArticles.length > 0 && (
        <div className="mt-12">
          <h2 className="text-lg font-medium mb-4">Artigos populares</h2>
          <ul className="space-y-2">
            {popularArticles.map((a) => (
              <li key={`${a!.category}/${a!.slug}`}>
                <Link
                  href={`/ajuda/${a!.category}/${a!.slug}`}
                  className="flex items-center justify-between bg-white/5 hover:bg-white/10 rounded-lg px-4 py-3 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">{a!.title}</p>
                    <p className="text-xs text-white/40">
                      {a!.categoryLabel}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
