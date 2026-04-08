import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components'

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
    <Html>
      <Head />
      <Preview>
        Novo lead: {leadName}
        {vehicleTitle ? ` — ${vehicleTitle}` : ''}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Novo lead recebido!</Heading>

          <Section style={card}>
            <Text style={label}>Nome</Text>
            <Text style={value}>{leadName}</Text>

            <Text style={label}>Telefone</Text>
            <Text style={value}>{leadPhone}</Text>

            {leadEmail && (
              <>
                <Text style={label}>E-mail</Text>
                <Text style={value}>{leadEmail}</Text>
              </>
            )}

            {vehicleTitle && (
              <>
                <Text style={label}>Veículo de interesse</Text>
                <Text style={value}>{vehicleTitle}</Text>
              </>
            )}

            {leadMessage && (
              <>
                <Text style={label}>Mensagem</Text>
                <Text style={value}>{leadMessage}</Text>
              </>
            )}
          </Section>

          <Section style={buttonSection}>
            <Link href={whatsappUrl} style={buttonGreen}>
              Responder no WhatsApp
            </Link>
            <Link href={dashboardUrl} style={buttonBlue}>
              Ver no painel
            </Link>
          </Section>

          <Hr style={hr} />

          <Text style={footer}>
            Você recebeu este e-mail porque um visitante enviou uma mensagem pela
            sua vitrine no Controle.autos. Responda rápido — leads atendidos em
            até 5 minutos têm 10x mais chance de conversão.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '24px',
  borderRadius: '8px',
  maxWidth: '480px',
}

const heading = {
  fontSize: '20px',
  fontWeight: '700' as const,
  color: '#1a1a2e',
  margin: '0 0 16px',
}

const card = {
  backgroundColor: '#f8f9fb',
  borderRadius: '8px',
  padding: '16px',
  margin: '0 0 20px',
}

const label = {
  fontSize: '12px',
  color: '#6b7280',
  margin: '8px 0 2px',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
}

const value = {
  fontSize: '15px',
  color: '#1a1a2e',
  margin: '0 0 4px',
  fontWeight: '500' as const,
}

const buttonSection = {
  textAlign: 'center' as const,
  margin: '0 0 20px',
}

const buttonGreen = {
  display: 'inline-block',
  backgroundColor: '#25d366',
  color: '#ffffff',
  fontSize: '14px',
  fontWeight: '600' as const,
  padding: '10px 20px',
  borderRadius: '6px',
  textDecoration: 'none',
  marginRight: '8px',
}

const buttonBlue = {
  display: 'inline-block',
  backgroundColor: '#3b82f6',
  color: '#ffffff',
  fontSize: '14px',
  fontWeight: '600' as const,
  padding: '10px 20px',
  borderRadius: '6px',
  textDecoration: 'none',
}

const hr = {
  borderColor: '#e5e7eb',
  margin: '16px 0',
}

const footer = {
  fontSize: '12px',
  color: '#9ca3af',
  lineHeight: '18px',
}
