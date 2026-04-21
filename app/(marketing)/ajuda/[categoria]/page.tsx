import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeftIcon, ArrowRightIcon, BookOpenIcon } from 'lucide-react'
import { getCategoryBySlug, HELP_CATEGORIES } from '@/lib/help/categories'
import { getAllArticles, getArticlesByCategory } from '@/lib/help/articles'
import HelpHeader from '../help-header'
import HelpDocsNav from '../help-docs-nav'

export async function generateStaticParams() {
  return HELP_CATEGORIES.map((cat) => ({ categoria: cat.slug }))
}

export async function generateMetadata(props: {
  params: Promise<{ categoria: string }>
}): Promise<Metadata> {
  const { categoria } = await props.params
  const cat = getCategoryBySlug(categoria)
  if (!cat) return {}
  return {
    title: `${cat.label} | Central de Ajuda - controle.autos`,
    description: `Artigos sobre ${cat.label.toLowerCase()} no Controle.autos`,
  }
}

export default async function CategoryPage(props: {
  params: Promise<{ categoria: string }>
}) {
  const { categoria } = await props.params
  const cat = getCategoryBySlug(categoria)
  if (!cat) notFound()

  const articles = getArticlesByCategory(categoria)
  const allArticles = getAllArticles()

  return (
    <main className="min-h-dvh text-white">
      <HelpHeader />

      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
        <HelpDocsNav articles={allArticles} activeCategory={categoria} />

        <div className="min-w-0">
          <section className="flex flex-col gap-6 border-b border-white/10 pb-8">
          <Link
            href="/ajuda"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-white/45 transition-colors hover:text-white"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Central de Ajuda
          </Link>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-white/35">
                Categoria
              </p>
              <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">
                {cat.label}
              </h1>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/60">
              <BookOpenIcon className="h-4 w-4 text-[var(--accent-fg)]" />
              {articles.length} {articles.length === 1 ? 'artigo' : 'artigos'}
            </div>
          </div>
          </section>

          <section className="py-10">
        {articles.length > 0 ? (
          <ul className="grid gap-3">
            {articles.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/ajuda/${categoria}/${a.slug}`}
                  className="group flex items-start justify-between gap-4 rounded-lg border border-white/10 bg-white/[0.04] px-5 py-4 transition-colors hover:border-[var(--accent-border)] hover:bg-white/[0.07]"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-white">
                      {a.title}
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-white/50">
                      {a.description}
                    </span>
                  </span>
                  <ArrowRightIcon className="mt-1 h-4 w-4 shrink-0 text-white/25 transition-colors group-hover:text-[var(--accent-fg)]" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-8 text-sm text-white/50">
            Nenhum artigo nesta categoria ainda.
          </div>
        )}
          </section>
        </div>
      </div>
    </main>
  )
}
