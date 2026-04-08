import Link from 'next/link'
import { ArrowLeftIcon, MailIcon } from 'lucide-react'
import { getNewsletterHistory } from '../actions'

const audienceLabels: Record<string, string> = {
  all: 'Todos',
  'plan:test_drive': 'Plano Test-drive',
  'plan:start': 'Plano Start',
  'plan:turbo': 'Plano Turbo',
  'status:active': 'Ativos',
  'status:trialing': 'Trialing',
  'status:past_due': 'Inadimplentes',
}

export const metadata = {
  title: 'Histórico de newsletters',
}

export default async function NewsletterHistoryPage() {
  const items = await getNewsletterHistory()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/newsletters"
          className="inline-flex items-center gap-1 text-sm text-white/50 hover:text-white/80 transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Voltar
        </Link>
        <h1 className="text-xl font-bold">Histórico de newsletters</h1>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 text-white/40">
          <MailIcon className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Nenhuma newsletter enviada ainda.</p>
        </div>
      ) : (
        <div className="border border-white/10 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-white/50">
                <th className="px-4 py-3 font-medium">Assunto</th>
                <th className="px-4 py-3 font-medium">Audiência</th>
                <th className="px-4 py-3 font-medium text-right">
                  Destinatários
                </th>
                <th className="px-4 py-3 font-medium text-right">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-medium">{item.subject}</span>
                  </td>
                  <td className="px-4 py-3 text-white/60">
                    {audienceLabels[item.audience] ?? item.audience}
                  </td>
                  <td className="px-4 py-3 text-right text-white/60">
                    {item.recipientCount}
                  </td>
                  <td className="px-4 py-3 text-right text-white/60">
                    {new Date(item.sentAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
