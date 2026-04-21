import { EMAIL_FROM, EMAIL_REPLY_TO_SUPPORT, resend } from './client'
import NewLeadEmail from './templates/new-lead'

type SendLeadNotificationInput = {
  to: string
  leadName: string
  leadPhone: string
  leadEmail?: string | null
  leadMessage?: string | null
  vehicleTitle?: string | null
  dashboardUrl: string
}

export async function sendLeadNotification(
  input: SendLeadNotificationInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: input.to,
      replyTo: EMAIL_REPLY_TO_SUPPORT,
      subject: `Novo lead: ${input.leadName}${input.vehicleTitle ? ` — ${input.vehicleTitle}` : ''}`,
      react: NewLeadEmail({
        leadName: input.leadName,
        leadPhone: input.leadPhone,
        leadEmail: input.leadEmail,
        leadMessage: input.leadMessage,
        vehicleTitle: input.vehicleTitle,
        dashboardUrl: input.dashboardUrl,
      }),
    })

    if (error) {
      console.error('[resend] send lead notification error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    console.error('[resend] send lead notification error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    }
  }
}
