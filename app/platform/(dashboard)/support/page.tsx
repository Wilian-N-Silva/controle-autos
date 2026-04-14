import Link from 'next/link'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import SupportForm from './support-form'

export const metadata = {
  title: 'Suporte',
}

const HELP_TOPICS = [
  { href: '/help/getting-started', label: 'Primeiros passos' },
  { href: '/help/vehicles', label: 'Cadastro de veículos' },
  { href: '/help/leads', label: 'Leads e atendimento' },
  { href: '/help/billing', label: 'Planos e cobrança' },
  { href: '/help/settings', label: 'Configurações da loja' },
]

export default async function SupportPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/login')

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Suporte</h1>
        <p className="text-white/60 text-sm mt-1">
          Antes de abrir um chamado, veja se a resposta já está na central de
          ajuda.
        </p>
      </div>

      <div className="flex flex-col gap-3 p-6 rounded-2xl bg-white/5 border border-white/10">
        <h2 className="text-lg font-bold">Central de ajuda</h2>
        <ul className="flex flex-col gap-2 text-sm">
          {HELP_TOPICS.map((topic) => (
            <li key={topic.href}>
              <Link
                href={topic.href}
                className="text-blue-400 hover:underline"
                target="_blank"
              >
                {topic.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <SupportForm />
    </div>
  )
}
