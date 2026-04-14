import { resend, EMAIL_FROM } from './client'
import { env } from '../env'

type SendSupportTicketInput = {
  fromEmail: string
  fromName: string
  tenantId: string
  tenantSlug: string
  subject: string
  message: string
}

export async function sendSupportTicket(
  input: SendSupportTicketInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: env.SUPPORT_EMAIL,
      replyTo: input.fromEmail,
      subject: `[Suporte] ${input.subject}`,
      text: [
        `De: ${input.fromName} <${input.fromEmail}>`,
        `Tenant: ${input.tenantSlug} (${input.tenantId})`,
        '',
        input.message,
      ].join('\n'),
    })

    if (error) {
      console.error('[resend] send support ticket error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    console.error('[resend] send support ticket error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    }
  }
}
