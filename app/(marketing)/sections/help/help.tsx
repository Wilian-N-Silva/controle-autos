import Link from 'next/link'
import {
  BookOpenIcon,
  CarIcon,
  CreditCardIcon,
  SparklesIcon,
  UsersIcon,
  ArrowRightIcon,
} from 'lucide-react'

const articles = [
  {
    title: 'Como funciona o cadastro de veículos',
    description: 'Veja como adicionar veículos ao seu pátio digital em minutos.',
    href: '/ajuda/vehicles/cadastrar-primeiro-veiculo',
    icon: CarIcon,
  },
  {
    title: 'Descrições com IA que vendem',
    description: 'Entenda como a IA cria anúncios persuasivos para seus veículos.',
    href: '/ajuda/marketing/usar-descricao-ia',
    icon: SparklesIcon,
  },
  {
    title: 'Leads: nunca perca uma oportunidade',
    description: 'Saiba como capturar e gerenciar contatos de interessados.',
    href: '/ajuda/leads/ver-e-responder-leads',
    icon: UsersIcon,
  },
  {
    title: 'Planos e preços',
    description: 'Conheça os planos e escolha o ideal para o seu negócio.',
    href: '/ajuda/billing/planos-e-precos',
    icon: CreditCardIcon,
  },
]

export default function HelpSection() {
  return (
    <section id="ajuda" className="flex justify-center">
      <div className="flex flex-col w-full max-w-304 gap-10 items-center py-16">
        <div className="max-w-200 text-center">
          <h2 className="text-3xl font-bold text-white">
            Tudo o que você precisa saber antes de começar
          </h2>
          <p className="text-lg text-white/80 mt-3">
            Explore nossa Central de Ajuda e veja como é simples gerenciar seu pátio.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          {articles.map((article) => (
            <Link
              key={article.href}
              href={article.href}
              className="group flex items-start gap-4 p-6 rounded-2xl border border-white/20 bg-white/[0.08] hover:bg-white/[0.12] hover:border-white/35 transition-colors"
            >
              <div className="shrink-0 w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <article.icon className="w-5 h-5 text-blue-400" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold text-white group-hover:text-blue-300 transition-colors">
                  {article.title}
                </h3>
                <p className="text-sm text-white/75">{article.description}</p>
              </div>
            </Link>
          ))}
        </div>

        <Link
          href="/ajuda"
          className="inline-flex items-center gap-2 text-blue-300 hover:text-white font-medium transition-colors"
        >
          <BookOpenIcon className="w-4 h-4" />
          Ver toda a Central de Ajuda
          <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>
    </section>
  )
}
