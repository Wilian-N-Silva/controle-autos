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
import type { ReactNode } from 'react'

type EmailLayoutProps = {
  preview: string
  title: string
  eyebrow?: string
  children: ReactNode
  footer?: ReactNode
}

export function EmailLayout({
  preview,
  title,
  eyebrow,
  children,
  footer,
}: EmailLayoutProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Section style={styles.header}>
            <Text style={styles.brand}>controle.autos</Text>
            {eyebrow && <Text style={styles.eyebrow}>{eyebrow}</Text>}
            <Heading style={styles.title}>{title}</Heading>
          </Section>

          <Section style={styles.content}>{children}</Section>

          <Hr style={styles.hr} />

          <Text style={styles.footer}>
            {footer ?? (
              <>
                Precisa de ajuda? Responda este e-mail ou fale com suporte@controle.autos.
              </>
            )}
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export function EmailButton({
  href,
  children,
  variant = 'primary',
}: {
  href: string
  children: ReactNode
  variant?: 'primary' | 'dark' | 'success'
}) {
  const style = {
    ...styles.button,
    ...(variant === 'dark' ? styles.buttonDark : {}),
    ...(variant === 'success' ? styles.buttonSuccess : {}),
  }

  return (
    <Link href={href} style={style}>
      {children}
    </Link>
  )
}

export function EmailCard({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'success' | 'warning'
}) {
  return (
    <Section
      style={{
        ...styles.card,
        ...(tone === 'success' ? styles.cardSuccess : {}),
        ...(tone === 'warning' ? styles.cardWarning : {}),
      }}
    >
      {children}
    </Section>
  )
}

export function Field({
  label,
  value,
}: {
  label: string
  value: ReactNode
}) {
  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </>
  )
}

export function Paragraph({ children }: { children: ReactNode }) {
  return <Text style={styles.paragraph}>{children}</Text>
}

export function SmallText({ children }: { children: ReactNode }) {
  return <Text style={styles.small}>{children}</Text>
}

export const styles = {
  body: {
    backgroundColor: '#f4f6f8',
    fontFamily:
      '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
    margin: 0,
  },
  container: {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    margin: '32px auto',
    maxWidth: '560px',
    overflow: 'hidden',
  },
  header: {
    backgroundColor: '#111827',
    padding: '28px 28px 24px',
  },
  brand: {
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: '700' as const,
    letterSpacing: 0,
    margin: '0 0 18px',
  },
  eyebrow: {
    color: '#93c5fd',
    fontSize: '12px',
    fontWeight: '700' as const,
    margin: '0 0 8px',
    textTransform: 'uppercase' as const,
  },
  title: {
    color: '#ffffff',
    fontSize: '24px',
    fontWeight: '700' as const,
    lineHeight: '30px',
    margin: 0,
  },
  content: {
    padding: '28px',
  },
  paragraph: {
    color: '#374151',
    fontSize: '15px',
    lineHeight: '24px',
    margin: '0 0 16px',
  },
  small: {
    color: '#6b7280',
    fontSize: '13px',
    lineHeight: '20px',
    margin: '0 0 12px',
  },
  card: {
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    margin: '0 0 20px',
    padding: '16px',
  },
  cardSuccess: {
    backgroundColor: '#ecfdf5',
    borderColor: '#bbf7d0',
  },
  cardWarning: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
  },
  label: {
    color: '#6b7280',
    fontSize: '11px',
    fontWeight: '700' as const,
    margin: '12px 0 3px',
    textTransform: 'uppercase' as const,
  },
  value: {
    color: '#111827',
    fontSize: '15px',
    fontWeight: '600' as const,
    lineHeight: '22px',
    margin: '0 0 4px',
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: '8px',
    color: '#ffffff',
    display: 'inline-block',
    fontSize: '14px',
    fontWeight: '700' as const,
    margin: '0 8px 8px 0',
    padding: '12px 18px',
    textDecoration: 'none',
  },
  buttonDark: {
    backgroundColor: '#111827',
  },
  buttonSuccess: {
    backgroundColor: '#16a34a',
  },
  hr: {
    borderColor: '#e5e7eb',
    margin: '0 28px',
  },
  footer: {
    color: '#6b7280',
    fontSize: '12px',
    lineHeight: '18px',
    margin: 0,
    padding: '18px 28px 28px',
  },
}
