import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeftIcon } from 'lucide-react'
import { getCategoryBySlug, HELP_CATEGORIES } from '@/lib/help/categories'
import { getArticlesByCategory } from '@/lib/help/articles'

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
    title: `${cat.label} | Central de Ajuda — controle.autos`,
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link
        href="/ajuda"
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors mb-6"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Central de Ajuda
      </Link>

      <h1 className="text-2xl font-bold mb-6">{cat.label}</h1>

      {articles.length > 0 ? (
        <ul className="space-y-2">
          {articles.map((a) => (
            <li key={a.slug}>
              <Link
                href={`/ajuda/${categoria}/${a.slug}`}
                className="block bg-white/5 hover:bg-white/10 rounded-lg px-5 py-4 transition-colors"
              >
                <p className="font-medium text-sm">{a.title}</p>
                <p className="text-xs text-white/40 mt-1">{a.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-white/40 text-sm">
          Nenhum artigo nesta categoria ainda.
        </p>
      )}
    </div>
  )
}
