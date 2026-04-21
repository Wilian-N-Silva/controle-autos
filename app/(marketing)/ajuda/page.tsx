import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CarIcon,
  CreditCardIcon,
  GlobeIcon,
  LifeBuoyIcon,
  RocketIcon,
  SparklesIcon,
  UsersIcon,
} from 'lucide-react'
import { HELP_CATEGORIES } from '@/lib/help/categories'
import { getAllArticles } from '@/lib/help/articles'
import HelpSearch from './help-search'
import HelpHeader from './help-header'
import HelpDocsNav from './help-docs-nav'

export const metadata: Metadata = {
  title: 'Central de Ajuda - controle.autos',
  description: 'Artigos, tutoriais e videos para usar o Controle.autos',
}

const iconMap: Record<string, React.ReactNode> = {
  Rocket: <RocketIcon className="h-6 w-6" />,
  Car: <CarIcon className="h-6 w-6" />,
  Users: <UsersIcon className="h-6 w-6" />,
  Sparkles: <SparklesIcon className="h-6 w-6" />,
  Globe: <GlobeIcon className="h-6 w-6" />,
  CreditCard: <CreditCardIcon className="h-6 w-6" />,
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
    <main className="min-h-dvh text-white">
      <HelpHeader />

      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_320px] lg:px-8">
        <HelpDocsNav articles={allArticles} />

        <div className="min-w-0">
          <section className="flex flex-col gap-8 border-b border-white/10 pb-10">
            <div className="flex max-w-3xl flex-col gap-4">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/65">
                <LifeBuoyIcon className="h-3.5 w-3.5 text-[var(--accent-fg)]" />
                suporte ao lojista
              </div>
              <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">
                Central de Ajuda
              </h1>
              <p className="max-w-2xl text-base leading-7 text-white/65">
                Encontre guias curtos para configurar a unidade, publicar
                veiculos, acompanhar leads, usar IA e resolver cobranca.
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--accent-bg-subtle)] text-[var(--accent-fg)]">
                  <BookOpenIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">Base de conhecimento</p>
                  <p className="mt-1 text-sm leading-6 text-white/55">
                    {allArticles.length} artigos organizados por fluxo de
                    trabalho.
                  </p>
                </div>
              </div>
            </div>

            <HelpSearch articles={searchIndex} />
          </section>

          <section id="categorias" className="scroll-mt-20 py-10">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-white/35">
                  Navegar por tema
                </p>
                <h2 className="mt-1 text-xl font-semibold">Categorias</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {categoriesWithCount.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/ajuda/${cat.slug}`}
                  className="group flex min-h-32 items-start gap-4 rounded-lg border border-white/10 bg-white/[0.04] p-5 transition-colors hover:border-[var(--accent-border)] hover:bg-white/[0.07]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[var(--accent-bg-subtle)] text-[var(--accent-fg)] transition-colors group-hover:bg-[var(--accent-bg-subtle-hover)]">
                    {iconMap[cat.icon]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-medium">{cat.label}</h3>
                      <ArrowRightIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/25 transition-colors group-hover:text-[var(--accent-fg)]" />
                    </div>
                    <p className="mt-3 text-sm text-white/45">
                      {cat.count} {cat.count === 1 ? 'artigo' : 'artigos'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {popularArticles.length > 0 && (
          <aside id="populares" className="scroll-mt-20 xl:pt-1">
            <div className="sticky top-20 rounded-lg border border-white/10 bg-white/[0.04] p-5">
              <h2 className="text-sm font-medium text-white/65">
                Artigos populares
              </h2>
              <ul className="mt-4 divide-y divide-white/10">
                {popularArticles.map((a) => (
                  <li key={`${a!.category}/${a!.slug}`}>
                    <Link
                      href={`/ajuda/${a!.category}/${a!.slug}`}
                      className="group flex items-start justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-5 text-white transition-colors group-hover:text-[var(--accent-fg)]">
                          {a!.title}
                        </p>
                        <p className="mt-1 text-xs text-white/40">
                          {a!.categoryLabel}
                        </p>
                      </div>
                      <ArrowRightIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/25 transition-colors group-hover:text-[var(--accent-fg)]" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>
    </main>
  )
}
