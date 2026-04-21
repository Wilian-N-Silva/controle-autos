import Link from 'next/link'
import { ArrowRightIcon } from 'lucide-react'
import { getArticle } from '@/lib/help/articles'

export function RelatedArticles({ slugs }: { slugs: string[] }) {
  if (!slugs || slugs.length === 0) return null

  const articles = slugs
    .map((ref) => {
      const [category, slug] = ref.split('/')
      if (!category || !slug) return null
      const article = getArticle(category, slug)
      if (!article) return null
      return { ...article, href: `/ajuda/${category}/${slug}` }
    })
    .filter(Boolean)

  if (articles.length === 0) return null

  return (
    <div className="mt-8 rounded-lg border border-white/10 bg-white/[0.04] p-5">
      <h3 className="mb-3 text-sm font-medium text-white/65">
        Artigos relacionados
      </h3>
      <ul className="space-y-2">
        {articles.map((a) => (
          <li key={a!.href}>
            <Link
              href={a!.href}
              className="flex items-center gap-2 text-sm text-[var(--accent-fg)] transition-colors hover:text-white"
            >
              <ArrowRightIcon className="h-3.5 w-3.5" />
              {a!.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
