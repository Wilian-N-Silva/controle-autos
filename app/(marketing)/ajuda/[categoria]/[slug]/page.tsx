import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeftIcon } from 'lucide-react'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { getCategoryBySlug, HELP_CATEGORIES } from '@/lib/help/categories'
import {
  getAllArticles,
  getArticle,
  getArticlesByCategory,
} from '@/lib/help/articles'
import { Callout } from '@/app/components/mdx/callout'
import { Steps } from '@/app/components/mdx/steps'
import { Video } from '@/app/components/mdx/video'
import { RelatedArticles } from '@/app/components/mdx/related-articles'

const mdxComponents = {
  Callout,
  Steps,
  Video,
}

export async function generateStaticParams() {
  const articles = getAllArticles()
  return articles.map((a) => ({
    categoria: a.category,
    slug: a.slug,
  }))
}

export async function generateMetadata(props: {
  params: Promise<{ categoria: string; slug: string }>
}): Promise<Metadata> {
  const { categoria, slug } = await props.params
  const article = getArticle(categoria, slug)
  if (!article) return {}
  return {
    title: `${article.title} | Central de Ajuda — controle.autos`,
    description: article.description,
    openGraph: {
      title: article.title,
      description: article.description,
      type: 'article',
    },
  }
}

export default async function ArticlePage(props: {
  params: Promise<{ categoria: string; slug: string }>
}) {
  const { categoria, slug } = await props.params
  const cat = getCategoryBySlug(categoria)
  if (!cat) notFound()

  const article = getArticle(categoria, slug)
  if (!article) notFound()

  const siblingArticles = getArticlesByCategory(categoria)

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <Link
        href={`/ajuda/${categoria}`}
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors mb-6"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        {cat.label}
      </Link>

      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className="hidden md:block w-56 shrink-0">
          <h3 className="text-xs font-medium text-white/40 uppercase tracking-wide mb-3">
            Nesta categoria
          </h3>
          <ul className="space-y-1">
            {siblingArticles.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/ajuda/${categoria}/${a.slug}`}
                  className={`block text-sm px-3 py-1.5 rounded-md transition-colors ${
                    a.slug === slug
                      ? 'bg-blue-600/20 text-blue-400 font-medium'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {a.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        {/* Article content */}
        <article className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold mb-2">{article.title}</h1>
          {article.updatedAt && (
            <p className="text-xs text-white/30 mb-6">
              Atualizado em{' '}
              {new Date(article.updatedAt).toLocaleDateString('pt-BR')}
            </p>
          )}

          {article.videoUrl && <Video url={article.videoUrl} />}

          <div className="prose prose-invert prose-sm max-w-none [&>p]:text-white/80 [&>p]:leading-relaxed [&>h2]:text-lg [&>h2]:font-semibold [&>h2]:mt-8 [&>h2]:mb-3 [&>h3]:font-medium [&>h3]:mt-6 [&>h3]:mb-2 [&>ul]:space-y-1 [&>ol]:space-y-1 [&>li]:text-white/80 [&>strong]:text-white">
            <MDXRemote source={article.content} components={mdxComponents} />
          </div>

          {article.relatedArticles && (
            <RelatedArticles slugs={article.relatedArticles} />
          )}
        </article>
      </div>
    </div>
  )
}
