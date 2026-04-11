import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
} from '@react-email/components'
import * as React from 'react'

interface VerifyEmailTemplateProps {
  verificationUrl: string
}

export const VerifyEmailTemplate = ({
  verificationUrl,
}: VerifyEmailTemplateProps) => {
  return (
    <Html>
      <Head />
      <Preview>Confirme seu e-mail no Controle.autos</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Verifique seu e-mail</Heading>
          <Text style={text}>
            Clique no link abaixo para verificar sua conta no Controle.autos:
          </Text>
          <Link href={verificationUrl} style={button}>
            Verificar E-mail
          </Link>
        </Container>
      </Body>
    </Html>
  )
}

export default VerifyEmailTemplate

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
}

const h1 = {
  color: '#333',
  fontSize: '24px',
  fontWeight: '600',
  lineHeight: '1.25',
  marginBottom: '24px',
  textAlign: 'center' as const,
}

const text = {
  color: '#333',
  fontSize: '16px',
  lineHeight: '24px',
  textAlign: 'center' as const,
}

const button = {
  backgroundColor: '#5469d4',
  borderRadius: '4px',
  color: '#fff',
  display: 'block',
  fontSize: '16px',
  fontWeight: '600',
  lineHeight: '40px',
  textAlign: 'center' as const,
  textDecoration: 'none',
  width: '200px',
  margin: '0 auto',
}
