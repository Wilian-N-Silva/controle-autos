import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Markdown,
  Preview,
  Text,
} from '@react-email/components'

type NewsletterEmailProps = {
  subject: string
  body: string
  unsubscribeUrl?: string
}

export default function NewsletterEmail({
  subject,
  body,
  unsubscribeUrl,
}: NewsletterEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{subject}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>{subject}</Heading>

          <Markdown
            markdownCustomStyles={{
              p: { fontSize: '14px', color: '#374151', lineHeight: '22px' },
              link: { color: '#3b82f6' },
              h2: { fontSize: '16px', fontWeight: '600', color: '#1a1a2e', margin: '20px 0 8px' },
              h3: { fontSize: '14px', fontWeight: '600', color: '#1a1a2e', margin: '16px 0 8px' },
              ul: { fontSize: '14px', color: '#374151', lineHeight: '22px' },
              ol: { fontSize: '14px', color: '#374151', lineHeight: '22px' },
            }}
          >
            {body}
          </Markdown>

          <Hr style={hr} />

          <Text style={footer}>
            Você recebeu este e-mail porque sua unidade está cadastrada no
            Controle.autos.
            {unsubscribeUrl && (
              <>
                {' '}
                <a href={unsubscribeUrl} style={unsubscribeLink}>
                  Cancelar inscrição
                </a>
              </>
            )}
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
  maxWidth: '560px',
}

const heading = {
  fontSize: '20px',
  fontWeight: '700' as const,
  color: '#1a1a2e',
  margin: '0 0 20px',
}

const hr = {
  borderColor: '#e5e7eb',
  margin: '24px 0 16px',
}

const footer = {
  fontSize: '12px',
  color: '#9ca3af',
  lineHeight: '18px',
}

const unsubscribeLink = {
  color: '#9ca3af',
  textDecoration: 'underline',
}
