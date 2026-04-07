'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { SearchIcon } from 'lucide-react'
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
    <div className="relative max-w-xl mx-auto">
      <div className="relative">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar artigos... (aceita erros de digitação)"
          className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-nocturne-800 border border-white/10 rounded-xl overflow-hidden z-10 shadow-xl">
          {results.length > 0 ? (
            <ul>
              {results.map(({ item: a }) => (
                <li key={`${a.category}/${a.slug}`}>
                  <Link
                    href={`/ajuda/${a.category}/${a.slug}`}
                    className="block px-4 py-3 hover:bg-white/5 transition-colors"
                    onClick={() => setQuery('')}
                  >
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-white/40">{a.categoryLabel}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3 text-sm text-white/40">
              Nenhum artigo encontrado.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
