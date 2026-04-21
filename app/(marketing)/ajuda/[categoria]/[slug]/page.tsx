import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeftIcon } from 'lucide-react'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { getCategoryBySlug } from '@/lib/help/categories'
import {
  getAllArticles,
  getArticle,
} from '@/lib/help/articles'
import { Callout } from '@/app/components/mdx/callout'
import { Steps } from '@/app/components/mdx/steps'
import { Video } from '@/app/components/mdx/video'
import { RelatedArticles } from '@/app/components/mdx/related-articles'
import HelpHeader from '../../help-header'
import HelpDocsNav from '../../help-docs-nav'

type TocItem = {
  id: string
  title: string
  level: 2 | 3
}

function getTextContent(children: React.ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children)
  }
  if (Array.isArray(children)) {
    return children.map(getTextContent).join('')
  }
  if (children && typeof children === 'object' && 'props' in children) {
    return getTextContent(
      (children as { props?: { children?: React.ReactNode } }).props?.children,
    )
  }
  return ''
}

function slugifyHeading(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

function extractTableOfContents(content: string): TocItem[] {
  return content
    .split('\n')
    .map((line) => {
      const match = line.match(/^(#{2,3})\s+(.+)$/)
      if (!match) return null

      const title = match[2]
        .replace(/[`*_]/g, '')
        .replace(/\s+#$/, '')
        .trim()
      if (!title) return null

      return {
        id: slugifyHeading(title),
        title,
        level: match[1].length as 2 | 3,
      }
    })
    .filter((item): item is TocItem => Boolean(item))
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 id={slugifyHeading(getTextContent(children))}>{children}</h2>
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 id={slugifyHeading(getTextContent(children))}>{children}</h3>
}

const mdxComponents = {
  Callout,
  Steps,
  Video,
  h2: H2,
  h3: H3,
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
    title: `${article.title} | Central de Ajuda - controle.autos`,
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

  const allArticles = getAllArticles()
  const tableOfContents = extractTableOfContents(article.content)

  return (
    <main className="min-h-dvh text-white">
      <HelpHeader />

      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_220px] lg:px-8">
        <HelpDocsNav
          articles={allArticles}
          activeCategory={categoria}
          activeSlug={slug}
        />

        <div className="min-w-0">
          <header className="border-b border-white/10 pb-8">
          <Link
            href={`/ajuda/${categoria}`}
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-white/45 transition-colors hover:text-white"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            {cat.label}
          </Link>

          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-wide text-white/35">
              Artigo da central de ajuda
            </p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">
              {article.title}
            </h1>
            {article.updatedAt && (
              <p className="mt-3 text-sm text-white/45">
                Atualizado em{' '}
                {new Date(article.updatedAt).toLocaleDateString('pt-BR')}
              </p>
            )}
          </div>
          </header>

        <article className="mt-8 min-w-0 rounded-lg border border-white/10 bg-white/[0.04] p-5 sm:p-8">
          {article.videoUrl && <Video url={article.videoUrl} />}

          <div className="prose prose-invert prose-sm max-w-none [&>p]:text-white/80 [&>p]:leading-7 [&>h2]:mt-9 [&>h2]:mb-3 [&>h2]:scroll-mt-6 [&>h2]:text-xl [&>h2]:font-semibold [&>h3]:mt-7 [&>h3]:mb-2 [&>h3]:scroll-mt-6 [&>h3]:font-medium [&>ol]:space-y-1 [&>ul]:space-y-1 [&>li]:text-white/80 [&>strong]:text-white">
            <MDXRemote source={article.content} components={mdxComponents} />
          </div>

          {article.relatedArticles && (
            <RelatedArticles slugs={article.relatedArticles} />
          )}
        </article>
        </div>

        <aside className="hidden xl:block">
          <div className="sticky top-20">
            <h3 className="text-xs font-medium uppercase tracking-wide text-white/35">
              Nesta pagina
            </h3>
            {tableOfContents.length > 0 ? (
              <nav className="mt-3">
                <ul className="space-y-1">
                  {tableOfContents.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={`block border-l border-white/10 py-1.5 text-sm leading-5 text-white/45 transition-colors hover:border-[var(--accent-border)] hover:text-white ${
                          item.level === 3 ? 'pl-6' : 'pl-3'
                        }`}
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : (
              <p className="mt-3 text-sm leading-6 text-white/40">
                Este artigo nao tem secoes internas.
              </p>
            )}
          </div>
        </aside>
      </div>
    </main>
  )
}
