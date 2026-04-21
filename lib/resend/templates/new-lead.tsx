import { EmailButton, EmailCard, EmailLayout, Field, Paragraph } from './components'

type NewLeadEmailProps = {
  leadName: string
  leadPhone: string
  leadEmail?: string | null
  leadMessage?: string | null
  vehicleTitle?: string | null
  dashboardUrl: string
}

export default function NewLeadEmail({
  leadName,
  leadPhone,
  leadEmail,
  leadMessage,
  vehicleTitle,
  dashboardUrl,
}: NewLeadEmailProps) {
  const whatsappUrl = `https://wa.me/55${leadPhone.replace(/\D/g, '')}`

  return (
    <EmailLayout
      preview={`Novo lead: ${leadName}${vehicleTitle ? ` - ${vehicleTitle}` : ''}`}
      eyebrow="Novo lead"
      title="Um comprador pediu atendimento"
      footer="Leads atendidos rapidamente tendem a converter melhor. Responda pelo WhatsApp ou acompanhe pelo painel."
    >
      <EmailCard>
        <Field label="Nome" value={leadName} />
        <Field label="Telefone" value={leadPhone} />
        {leadEmail && <Field label="E-mail" value={leadEmail} />}
        {vehicleTitle && <Field label="Veiculo de interesse" value={vehicleTitle} />}
        {leadMessage && <Field label="Mensagem" value={leadMessage} />}
      </EmailCard>

      <EmailButton href={whatsappUrl} variant="success">
        Responder no WhatsApp
      </EmailButton>
      <EmailButton href={dashboardUrl}>Ver no painel</EmailButton>

      <Paragraph>
        O contato tambem fica salvo no CRM para acompanhamento.
      </Paragraph>
    </EmailLayout>
  )
}
