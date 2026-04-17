import { EmailButton, EmailCard, EmailLayout, Field, Paragraph } from './components'

const planLabels: Record<string, string> = {
  test_drive: 'Test-drive',
  start: 'Start',
  turbo: 'Turbo',
}

type PlanChangedEmailProps = {
  businessName: string
  oldPlan: string
  newPlan: string
  dashboardUrl: string
}

export default function PlanChangedEmail({
  businessName,
  oldPlan,
  newPlan,
  dashboardUrl,
}: PlanChangedEmailProps) {
  const oldLabel = planLabels[oldPlan] ?? oldPlan
  const newLabel = planLabels[newPlan] ?? newPlan
  const isUpgrade = newPlan === 'turbo' || (newPlan === 'start' && oldPlan === 'test_drive')

  return (
    <EmailLayout
      preview={`Plano alterado: ${oldLabel} para ${newLabel}`}
      eyebrow="Assinatura"
      title={`Plano ${isUpgrade ? 'atualizado' : 'alterado'}`}
      footer="Voce recebeu este e-mail porque houve uma alteracao no plano da sua unidade no controle.autos."
    >
      <Paragraph>
        O plano da <strong>{businessName}</strong> foi alterado com sucesso.
      </Paragraph>

      <EmailCard>
        <Field label="Plano anterior" value={oldLabel} />
        <Field label="Novo plano" value={newLabel} />
      </EmailCard>

      <EmailButton href={dashboardUrl}>Ver meu plano</EmailButton>
    </EmailLayout>
  )
}
