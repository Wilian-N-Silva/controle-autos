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
    <Html>
      <Head />
      <Preview>
        {`${businessName}: seu teste gratuito expira em ${daysLeft} ${daysLeft === 1 ? 'dia' : 'dias'}`}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Seu teste está acabando</Heading>

          <Text style={text}>
            O período de teste da <strong>{businessName}</strong> expira em{' '}
            <strong>
              {daysLeft} {daysLeft === 1 ? 'dia' : 'dias'}
            </strong>
            . Após esse prazo, o acesso ao painel será limitado.
          </Text>

          <Section style={card}>
            <Text style={label}>O que acontece depois?</Text>
            <Text style={text}>
              Sua vitrine ficará temporariamente indisponível e novos leads
              não serão capturados. Seus dados ficam preservados por 90 dias.
            </Text>
            <Text style={text}>
              Para continuar sem interrupção, escolha um plano agora.
            </Text>
          </Section>

          <Section style={buttonSection}>
            <Link href={billingUrl} style={buttonPrimary}>
              Escolher um plano
            </Link>
          </Section>

          <Hr style={hr} />

          <Text style={footer}>
            Você recebeu este e-mail porque está no período de teste do
            Controle.autos. Se não deseja continuar, nenhuma ação é
            necessária.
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

const text = {
  fontSize: '14px',
  color: '#374151',
  lineHeight: '22px',
  margin: '0 0 12px',
}

const card = {
  backgroundColor: '#fef3c7',
  borderRadius: '8px',
  padding: '16px',
  margin: '0 0 20px',
}

const label = {
  fontSize: '12px',
  color: '#92400e',
  margin: '0 0 8px',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
  fontWeight: '600' as const,
}

const buttonSection = {
  textAlign: 'center' as const,
  margin: '0 0 20px',
}

const buttonPrimary = {
  display: 'inline-block',
  backgroundColor: '#3b82f6',
  color: '#ffffff',
  fontSize: '14px',
  fontWeight: '600' as const,
  padding: '12px 28px',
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
