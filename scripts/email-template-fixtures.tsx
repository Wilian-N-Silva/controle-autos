import type { ReactElement } from 'react'
import NewLeadEmail from '../lib/resend/templates/new-lead'
import NewsletterEmail from '../lib/resend/templates/newsletter'
import PaymentConfirmedEmail from '../lib/resend/templates/payment-confirmed'
import PlanChangedEmail from '../lib/resend/templates/plan-changed'
import ResetPasswordEmail from '../lib/resend/templates/reset-password'
import TrialExpiringEmail from '../lib/resend/templates/trial-expiring'
import VerifyEmailTemplate from '../lib/resend/templates/verify-email'
import WelcomeEmail from '../lib/resend/templates/welcome'

export type EmailTemplateFixture = {
  name: string
  subject: string
  component: ReactElement
}

const dashboardUrl = 'https://app.controle.autos'
const storefrontUrl = 'https://demo.controle.autos'

export const emailTemplateFixtures: EmailTemplateFixture[] = [
  {
    name: 'welcome',
    subject: 'Bem-vindo ao controle.autos',
    component: (
      <WelcomeEmail
        businessName="AutoCenter Demo"
        dashboardUrl={dashboardUrl}
        storefrontUrl={storefrontUrl}
      />
    ),
  },
  {
    name: 'verify-email',
    subject: 'Verifique seu e-mail - controle.autos',
    component: (
      <VerifyEmailTemplate verificationUrl={`${dashboardUrl}/verify-email?token=demo-token`} />
    ),
  },
  {
    name: 'reset-password',
    subject: 'Redefinir sua senha - controle.autos',
    component: (
      <ResetPasswordEmail
        resetUrl={`${dashboardUrl}/reset-password?token=demo-token`}
        expiresInMinutes={30}
      />
    ),
  },
  {
    name: 'new-lead',
    subject: 'Novo lead: Maria Souza',
    component: (
      <NewLeadEmail
        leadName="Maria Souza"
        leadPhone="(11) 99999-9999"
        leadEmail="maria@example.com"
        leadMessage="Tenho interesse no veiculo e gostaria de agendar uma visita."
        vehicleTitle="Honda Civic EXL 2.0 2023"
        dashboardUrl={`${dashboardUrl}/leads`}
      />
    ),
  },
  {
    name: 'trial-expiring',
    subject: 'AutoCenter Demo: seu teste expira em 2 dias',
    component: (
      <TrialExpiringEmail
        businessName="AutoCenter Demo"
        daysLeft={2}
        billingUrl={`${dashboardUrl}/settings?tab=assinatura`}
      />
    ),
  },
  {
    name: 'payment-confirmed',
    subject: 'Pagamento confirmado - AutoCenter Demo',
    component: (
      <PaymentConfirmedEmail
        businessName="AutoCenter Demo"
        amount="149,90"
        dueDate="20/04/2026"
        dashboardUrl={dashboardUrl}
      />
    ),
  },
  {
    name: 'plan-changed',
    subject: 'Plano alterado: Start para Turbo',
    component: (
      <PlanChangedEmail
        businessName="AutoCenter Demo"
        oldPlan="start"
        newPlan="turbo"
        dashboardUrl={`${dashboardUrl}/settings?tab=assinatura`}
      />
    ),
  },
  {
    name: 'newsletter',
    subject: 'Novidades do controle.autos',
    component: (
      <NewsletterEmail
        subject="Novidades do controle.autos"
        body={[
          '## Melhorias da semana',
          '',
          '- Vitrines com busca mais clara',
          '- Painel de prontidao de lancamento',
          '- Emails operacionais com reply-to monitorado',
          '',
          '[Acessar o painel](https://app.controle.autos)',
        ].join('\n')}
        unsubscribeUrl="https://controle.autos/api/newsletter/unsubscribe?token=demo"
      />
    ),
  },
]

export function selectEmailFixtures(names: string[]): EmailTemplateFixture[] {
  if (names.length === 0 || names.includes('all')) {
    return emailTemplateFixtures
  }

  const selected = new Set(names)
  const fixtures = emailTemplateFixtures.filter((fixture) => selected.has(fixture.name))

  const missing = names.filter(
    (name) => name !== 'all' && !emailTemplateFixtures.some((fixture) => fixture.name === name),
  )
  if (missing.length > 0) {
    throw new Error(
      `Unknown email template: ${missing.join(', ')}. Available: ${emailTemplateFixtures
        .map((fixture) => fixture.name)
        .join(', ')}`,
    )
  }

  return fixtures
}
