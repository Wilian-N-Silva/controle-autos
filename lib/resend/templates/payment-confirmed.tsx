import { EmailButton, EmailCard, EmailLayout, Field, Paragraph } from './components'

type PaymentConfirmedEmailProps = {
  businessName: string
  amount: string
  dueDate: string
  dashboardUrl: string
}

export default function PaymentConfirmedEmail({
  businessName,
  amount,
  dueDate,
  dashboardUrl,
}: PaymentConfirmedEmailProps) {
  return (
    <EmailLayout
      preview={`Pagamento confirmado para ${businessName}`}
      eyebrow="Financeiro"
      title="Pagamento confirmado"
      footer="Voce recebeu este e-mail porque sua unidade possui uma assinatura no controle.autos. Para duvidas, responda este e-mail."
    >
      <Paragraph>
        O pagamento da <strong>{businessName}</strong> foi confirmado com sucesso.
      </Paragraph>

      <EmailCard tone="success">
        <Field label="Valor" value={`R$ ${amount}`} />
        <Field label="Vencimento" value={dueDate} />
      </EmailCard>

      <Paragraph>
        Seus creditos foram renovados e sua assinatura esta ativa.
      </Paragraph>

      <EmailButton href={dashboardUrl}>Acessar o painel</EmailButton>
    </EmailLayout>
  )
}
