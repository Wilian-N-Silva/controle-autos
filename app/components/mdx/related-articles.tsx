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
    <div className="mt-8 pt-6 border-t border-white/10">
      <h3 className="text-sm font-medium text-white/60 mb-3">
        Artigos relacionados
      </h3>
      <ul className="space-y-2">
        {articles.map((a) => (
          <li key={a!.href}>
            <Link
              href={a!.href}
              className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              <ArrowRightIcon className="w-3.5 h-3.5" />
              {a!.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
