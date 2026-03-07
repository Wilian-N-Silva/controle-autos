import PlanCard from './planCard'
import { Plan } from './plans.types'

const plans: Plan[] = [
  {
    title: 'Lite',
    price: '347',
    benefits: [
      'Até 10 veículos cadastrados',
      'Preenchimento com dados da FIPE',
      'Subdomínio compartilhado',
      'Carga única de 10 créditos de IA',
      'Gerador de post simples com IA',
      'Listagem simples de Leads',
      'Métricas simples',
      'Suporte por e-mail',
    ],
  },
  {
    title: 'Elite',
    price: '347',
    benefits: [
      'Até 10 veículos cadastrados',
      'Preenchimento com dados da FIPE',
      'Subdomínio compartilhado',
      'Carga única de 10 créditos de IA',
      'Gerador de post simples com IA',
      'Listagem simples de Leads',
      'Métricas simples',
      'Suporte por e-mail',
    ],
  },
  {
    title: 'Pro',
    price: '347',
    benefits: [
      'Até 10 veículos cadastrados',
      'Preenchimento com dados da FIPE',
      'Subdomínio compartilhado',
      'Carga única de 10 créditos de IA',
      'Gerador de post simples com IA',
      'Listagem simples de Leads',
      'Métricas simples',
      'Suporte por e-mail',
    ],
  },
]

export default function PlansSection() {
  return (
    <section id="planos" className="flex justify-center">
      <div className="flex flex-col w-full max-w-304 gap-6 items-center py-16">
        <div className="max-w-200 text-center">
          <h1>O plano certo para o tamanho do seu pátio.</h1>
          <h2>
            Conheça a estrutura de planos que será liberada após a fase de
            validação.
          </h2>
        </div>
        <div className="flex flex-row gap-8 w-full">
          {plans.map((plan, index) => (
            <PlanCard key={`plan-${index}`} data={plan} cardIndex={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
