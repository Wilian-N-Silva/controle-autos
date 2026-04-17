import { Hr, Link, Markdown, Text } from '@react-email/components'
import { EmailLayout, styles } from './components'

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
    <EmailLayout
      preview={subject}
      eyebrow="Novidades"
      title={subject}
      footer={
        <>
          Voce recebeu este e-mail porque sua unidade esta cadastrada no controle.autos.
          {unsubscribeUrl && (
            <>
              {' '}
              <Link href={unsubscribeUrl} style={unsubscribeLink}>
                Cancelar inscricao
              </Link>
            </>
          )}
        </>
      }
    >
      <Markdown
        markdownCustomStyles={{
          p: { ...styles.paragraph },
          link: { color: '#2563eb' },
          h2: {
            color: '#111827',
            fontSize: '18px',
            fontWeight: '700',
            margin: '24px 0 8px',
          },
          h3: {
            color: '#111827',
            fontSize: '15px',
            fontWeight: '700',
            margin: '20px 0 8px',
          },
          ul: { color: '#374151', fontSize: '15px', lineHeight: '24px' },
          ol: { color: '#374151', fontSize: '15px', lineHeight: '24px' },
        }}
      >
        {body}
      </Markdown>

      <Hr style={{ borderColor: '#e5e7eb', margin: '20px 0' }} />
      <Text style={styles.small}>
        Dica: responda este e-mail se quiser falar com o time.
      </Text>
    </EmailLayout>
  )
}

const unsubscribeLink = {
  color: '#6b7280',
  textDecoration: 'underline',
}
