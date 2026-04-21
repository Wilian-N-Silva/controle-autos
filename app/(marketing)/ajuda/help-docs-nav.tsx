import Link from 'next/link'
import { HELP_CATEGORIES } from '@/lib/help/categories'
import type { ArticleMeta } from '@/lib/help/articles'

type Props = {
  articles: ArticleMeta[]
  activeCategory?: string
  activeSlug?: string
}

export default function HelpDocsNav({
  articles,
  activeCategory,
  activeSlug,
}: Props) {
  const groups = HELP_CATEGORIES.map((category) => ({
    ...category,
    articles: articles.filter((article) => article.category === category.slug),
  })).filter((category) => category.articles.length > 0)

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-lg border border-white/10 bg-white/[0.04] p-4">
        <h2 className="px-2 pb-3 text-xs font-medium uppercase tracking-wide text-white/65">
          Documentacao
        </h2>
        <nav className="space-y-6">
          {groups.map((group) => (
            <div key={group.slug}>
              <Link
                href={`/ajuda/${group.slug}`}
                className={`block rounded-md px-2 py-1.5 text-sm font-medium ${
                  group.slug === activeCategory
                    ? 'bg-white/10 text-white'
                    : 'text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {group.label}
              </Link>
              <ul className="mt-2 space-y-1">
                {group.articles.map((item) => (
                  <li key={`${item.category}/${item.slug}`}>
                    <Link
                      href={`/ajuda/${item.category}/${item.slug}`}
                      className={`block rounded-md px-2 py-1.5 text-sm leading-5 transition-colors ${
                        item.category === activeCategory &&
                        item.slug === activeSlug
                          ? 'bg-white font-medium text-nocturne-900'
                          : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  )
}
