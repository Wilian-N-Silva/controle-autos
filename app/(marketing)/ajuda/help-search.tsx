'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRightIcon, SearchIcon } from 'lucide-react'
import Fuse from 'fuse.js'

type SearchItem = {
  title: string
  description: string
  category: string
  categoryLabel: string
  slug: string
}

export default function HelpSearch({ articles }: { articles: SearchItem[] }) {
  const [query, setQuery] = useState('')

  const fuse = useMemo(
    () =>
      new Fuse(articles, {
        keys: [
          { name: 'title', weight: 2 },
          { name: 'description', weight: 1 },
          { name: 'categoryLabel', weight: 0.5 },
        ],
        threshold: 0.4,
        ignoreLocation: true,
        minMatchCharLength: 2,
      }),
    [articles],
  )

  const results = query.length >= 2 ? fuse.search(query).slice(0, 8) : []

  return (
    <div className="relative w-full max-w-2xl">
      <div className="relative">
        <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/35" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por assunto, exemplo: placa, dominio, leads"
          aria-label="Buscar artigos da central de ajuda"
          className="h-14 w-full rounded-lg border border-white/10 bg-white/[0.07] pl-12 pr-4 text-base text-white shadow-lg shadow-black/15 outline-none transition-colors placeholder:text-white/35 focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-bg-solid)]/35"
        />
      </div>

      {query.length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-10 mt-2 max-h-96 overflow-y-auto rounded-lg border border-white/10 bg-nocturne-900 shadow-2xl">
          {results.length > 0 ? (
            <ul className="divide-y divide-white/10">
              {results.map(({ item: a }) => (
                <li key={`${a.category}/${a.slug}`}>
                  <Link
                    href={`/ajuda/${a.category}/${a.slug}`}
                    className="group flex items-start justify-between gap-4 px-4 py-3 transition-colors hover:bg-white/[0.06]"
                    onClick={() => setQuery('')}
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-white">
                        {a.title}
                      </span>
                      <span className="mt-1 block text-xs text-white/45">
                        {a.categoryLabel}
                      </span>
                    </span>
                    <ArrowRightIcon className="mt-1 h-4 w-4 shrink-0 text-white/25 transition-colors group-hover:text-[var(--accent-fg)]" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-4 text-sm text-white/45">
              Nenhum artigo encontrado.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
