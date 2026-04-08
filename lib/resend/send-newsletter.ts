import { resend, EMAIL_FROM } from './client'
import NewsletterEmail from './templates/newsletter'

type SendNewsletterInput = {
  to: string[]
  subject: string
  body: string
}

export async function sendNewsletterEmail(
  input: SendNewsletterInput,
): Promise<{ success: boolean; sent: number; error?: string }> {
  let sent = 0

  try {
    // Resend batch API supports up to 100 emails per call
    const batchSize = 100
    for (let i = 0; i < input.to.length; i += batchSize) {
      const batch = input.to.slice(i, i + batchSize)

      const emails = batch.map((to) => ({
        from: EMAIL_FROM,
        to,
        subject: input.subject,
        react: NewsletterEmail({
          subject: input.subject,
          body: input.body,
        }),
      }))

      const { error } = await resend.batch.send(emails)

      if (error) {
        console.error('[resend] batch send error:', error)
        return { success: false, sent, error: error.message }
      }

      sent += batch.length
    }

    return { success: true, sent }
  } catch (err) {
    console.error('[resend] newsletter send error:', err)
    return {
      success: false,
      sent,
      error: err instanceof Error ? err.message : 'Unknown error',
    }
  }
}
