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

type WelcomeEmailProps = {
  businessName: string
  dashboardUrl: string
  storefrontUrl: string
}

export default function WelcomeEmail({
  businessName,
  dashboardUrl,
  storefrontUrl,
}: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Bem-vindo ao Controle.autos, {businessName}!</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>
            Bem-vindo ao Controle.autos!
          </Heading>

          <Text style={text}>
            Sua unidade <strong>{businessName}</strong> está pronta. Você tem 7
            dias de teste gratuito para explorar todas as funcionalidades.
          </Text>

          <Section style={card}>
            <Text style={label}>Primeiros passos</Text>
            <Text style={text}>
              1. Cadastre seu primeiro veículo no pátio{'\n'}
              2. Compartilhe sua vitrine com clientes{'\n'}
              3. Receba leads diretamente no painel
            </Text>
          </Section>

          <Section style={buttonSection}>
            <Link href={dashboardUrl} style={buttonPrimary}>
              Acessar o painel
            </Link>
            <Link href={storefrontUrl} style={buttonSecondary}>
              Ver minha vitrine
            </Link>
          </Section>

          <Hr style={hr} />

          <Text style={footer}>
            Precisa de ajuda? Acesse nossa Central de Ajuda ou responda este
            e-mail. Estamos aqui para ajudar sua revenda a vender mais.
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
  backgroundColor: '#f8f9fb',
  borderRadius: '8px',
  padding: '16px',
  margin: '0 0 20px',
}

const label = {
  fontSize: '12px',
  color: '#6b7280',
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
  padding: '10px 20px',
  borderRadius: '6px',
  textDecoration: 'none',
  marginRight: '8px',
}

const buttonSecondary = {
  display: 'inline-block',
  backgroundColor: '#1a1a2e',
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
