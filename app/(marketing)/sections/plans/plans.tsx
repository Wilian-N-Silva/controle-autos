import {
  PLAN_LABELS,
  PLAN_PRICES,
  UPSELL_PRICES,
} from '@/lib/entitlements/pricing'
import { PLAN_ENTITLEMENTS } from '@/lib/entitlements/plans'
import PlanCard from './planCard'
import { Plan } from './plans.types'

function formatBrl(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value)
}

const plans: Plan[] = [
  {
    title: PLAN_LABELS.start,
    eyebrow: 'Para começar a vender online',
    price: formatBrl(PLAN_PRICES.start.monthly),
    period: '/mês',
    description:
      'O essencial para manter estoque, vitrine e captação de interessados funcionando sem depender de planilhas.',
    billingNote: `ou ${formatBrl(PLAN_PRICES.start.yearly)}/ano`,
    ctaLabel: `Escolher ${PLAN_LABELS.start}`,
    ctaHref: '/platform/signup',
    featured: true,
    benefits: [
      `Até ${PLAN_ENTITLEMENTS.start.vehicleLimit} veículos ativos`,
      `${PLAN_ENTITLEMENTS.start.plateSearchLimit} buscas por placa por mês`,
      `${PLAN_ENTITLEMENTS.start.monthlyAiCredits} créditos de IA por mês + ${PLAN_ENTITLEMENTS.start.initialTopupCredits} iniciais`,
      'Vitrine com subdomínio compartilhado',
      `Domínio próprio como adicional (${formatBrl(UPSELL_PRICES.customDomainAddon)}/mês)`,
      'Leads em lista e métricas simples',
      'Suporte por e-mail',
    ],
  },
  {
    title: PLAN_LABELS.turbo,
    eyebrow: 'Para operação em crescimento',
    price: formatBrl(PLAN_PRICES.turbo.monthly),
    period: '/mês',
    description:
      'Mais capacidade, automação comercial e recursos de acompanhamento para pátios com giro maior.',
    billingNote: `ou ${formatBrl(PLAN_PRICES.turbo.yearly)}/ano`,
    ctaLabel: `Escolher ${PLAN_LABELS.turbo}`,
    ctaHref: '/platform/signup',
    benefits: [
      `Até ${PLAN_ENTITLEMENTS.turbo.vehicleLimit} veículos ativos`,
      `${PLAN_ENTITLEMENTS.turbo.plateSearchLimit} buscas por placa por mês`,
      `${PLAN_ENTITLEMENTS.turbo.monthlyAiCredits} créditos de IA por mês`,
      'Domínio próprio incluso',
      'CRM em kanban e métricas detalhadas',
      'Templates de post com variáveis',
      'Suporte prioritário via WhatsApp',
    ],
  },
]

export default function PlansSection() {
  const testDrive = PLAN_ENTITLEMENTS.test_drive

  return (
    <section id="planos" className="flex justify-center">
      <div className="flex w-full max-w-304 flex-col items-center gap-8 px-4 py-16">
        <div className="flex max-w-200 flex-col gap-4 text-center">
          <h1 className="text-white">O plano certo para o tamanho do seu pátio.</h1>
          <h2 className="text-white/85">
            Comece grátis por 7 dias e avance para Start ou Turbo quando sua
            vitrine precisar de mais capacidade.
          </h2>
        </div>

        <div className="w-full rounded-lg border border-white/40 bg-white/10 p-5 text-center">
          <p className="text-sm font-semibold text-white">
            Test-drive incluso por 7 dias
          </p>
          <p className="mt-2 text-sm text-white/85">
            Você cria a conta sem pagar, testa com {testDrive.vehicleLimit}{' '}
            veículo ativo, {testDrive.plateSearchLimit} buscas por placa e{' '}
            {testDrive.initialTopupCredits} crédito de IA na ativação.
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2">
          {plans.map((plan, index) => (
            <PlanCard key={`plan-${index}`} data={plan} cardIndex={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
