import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeftIcon } from 'lucide-react'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { getAllLegalArticles, getLegalArticle } from '@/lib/legal/articles'
import { Callout } from '@/app/components/mdx/callout'

const mdxComponents = {
  Callout,
}

export async function generateStaticParams() {
  const articles = getAllLegalArticles()
  return articles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await props.params
  const article = getLegalArticle(slug)
  if (!article) return {}
  return {
    title: `${article.title} — controle.autos`,
    description: article.description,
  }
}

export default async function LegalPage(props: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await props.params
  const article = getLegalArticle(slug)
  if (!article) notFound()

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors mb-8"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Voltar
      </Link>

      <article>
        <h1 className="text-2xl font-bold mb-2">{article.title}</h1>
        {article.updatedAt && (
          <p className="text-xs text-white/30 mb-8">
            Atualizado em{' '}
            {new Date(article.updatedAt).toLocaleDateString('pt-BR')}
          </p>
        )}

        <div className="prose prose-invert prose-sm max-w-none [&>p]:text-white/80 [&>p]:leading-relaxed [&>h2]:text-lg [&>h2]:font-semibold [&>h2]:mt-8 [&>h2]:mb-3 [&>h3]:font-medium [&>h3]:mt-6 [&>h3]:mb-2 [&>ul]:space-y-1 [&>ol]:space-y-1 [&>li]:text-white/80 [&>strong]:text-white">
          <MDXRemote source={article.content} components={mdxComponents} />
        </div>
      </article>
    </div>
  )
}
