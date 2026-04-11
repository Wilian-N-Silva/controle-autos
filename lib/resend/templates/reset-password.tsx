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

type ResetPasswordEmailProps = {
  resetUrl: string
  expiresInMinutes: number
}

export default function ResetPasswordEmail({
  resetUrl,
  expiresInMinutes,
}: ResetPasswordEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Redefina sua senha do Controle.autos</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Redefinir senha</Heading>

          <Text style={text}>
            Recebemos uma solicitação para redefinir a senha da sua conta.
            Clique no botão abaixo para escolher uma nova senha.
          </Text>

          <Section style={buttonSection}>
            <Link href={resetUrl} style={buttonPrimary}>
              Redefinir minha senha
            </Link>
          </Section>

          <Text style={textSmall}>
            Este link expira em {expiresInMinutes} minutos. Se você não
            solicitou esta redefinição, pode ignorar este e-mail com
            segurança.
          </Text>

          <Hr style={hr} />

          <Text style={footer}>
            Se o botão não funcionar, copie e cole o endereço abaixo no seu
            navegador:
            <br />
            <span style={urlFallback}>{resetUrl}</span>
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
  margin: '0 0 16px',
}

const textSmall = {
  fontSize: '13px',
  color: '#6b7280',
  lineHeight: '20px',
  margin: '0 0 12px',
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

const urlFallback = {
  color: '#6b7280',
  wordBreak: 'break-all' as const,
}
