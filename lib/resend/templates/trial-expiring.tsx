import { EmailButton, EmailCard, EmailLayout, Paragraph } from './components'

type TrialExpiringEmailProps = {
  businessName: string
  daysLeft: number
  billingUrl: string
}

export default function TrialExpiringEmail({
  businessName,
  daysLeft,
  billingUrl,
}: TrialExpiringEmailProps) {
  return (
    <EmailLayout
      preview={`${businessName}: seu teste expira em ${daysLeft} ${daysLeft === 1 ? 'dia' : 'dias'}`}
      eyebrow="Teste gratuito"
      title="Seu teste esta acabando"
      footer="Se nao quiser continuar, nenhuma acao e necessaria. Seus dados seguem as regras de retencao do produto."
    >
      <Paragraph>
        O periodo de teste da <strong>{businessName}</strong> expira em{' '}
        <strong>
          {daysLeft} {daysLeft === 1 ? 'dia' : 'dias'}
        </strong>
        .
      </Paragraph>

      <EmailCard tone="warning">
        <Paragraph>
          Depois do prazo, a vitrine pode ficar indisponivel e o painel entra em modo limitado.
        </Paragraph>
      </EmailCard>

      <EmailButton href={billingUrl}>Escolher um plano</EmailButton>
    </EmailLayout>
  )
}
