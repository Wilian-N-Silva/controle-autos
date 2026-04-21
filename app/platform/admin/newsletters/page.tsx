import Link from 'next/link'
import { HistoryIcon } from 'lucide-react'
import NewsletterForm from './newsletter-form'

export const metadata = {
  title: 'Newsletters',
}

export default function NewslettersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Nova newsletter</h1>
        <Link
          href="/admin/newsletters/history"
          className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white/80 transition-colors"
        >
          <HistoryIcon className="w-4 h-4" />
          Histórico
        </Link>
      </div>

      <NewsletterForm />
    </div>
  )
}
