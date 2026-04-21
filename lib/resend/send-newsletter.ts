import {
  EMAIL_FROM_NEWSLETTER,
  EMAIL_REPLY_TO_CONTACT,
  resend,
} from './client'
import NewsletterEmail from './templates/newsletter'
import { buildUnsubscribeUrl } from '@/lib/newsletter/unsubscribe-token'

export type NewsletterRecipient = {
  email: string
  tenantId: string
}

type SendNewsletterInput = {
  recipients: NewsletterRecipient[]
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
    for (let i = 0; i < input.recipients.length; i += batchSize) {
      const batch = input.recipients.slice(i, i + batchSize)

      const emails = batch.map((recipient) => ({
        from: EMAIL_FROM_NEWSLETTER,
        to: recipient.email,
        replyTo: EMAIL_REPLY_TO_CONTACT,
        subject: input.subject,
        react: NewsletterEmail({
          subject: input.subject,
          body: input.body,
          unsubscribeUrl: buildUnsubscribeUrl(recipient.tenantId),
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
