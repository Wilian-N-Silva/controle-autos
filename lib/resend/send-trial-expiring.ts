import { EMAIL_FROM_BILLING, EMAIL_REPLY_TO_BILLING, resend } from './client'
import TrialExpiringEmail from './templates/trial-expiring'

type SendTrialExpiringInput = {
  to: string
  businessName: string
  daysLeft: number
  billingUrl: string
}

export async function sendTrialExpiringEmail(
  input: SendTrialExpiringInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM_BILLING,
      to: input.to,
      replyTo: EMAIL_REPLY_TO_BILLING,
      subject: `${input.businessName}: seu teste expira em ${input.daysLeft} ${input.daysLeft === 1 ? 'dia' : 'dias'}`,
      react: TrialExpiringEmail({
        businessName: input.businessName,
        daysLeft: input.daysLeft,
        billingUrl: input.billingUrl,
      }),
    })

    if (error) {
      console.error('[resend] send trial-expiring error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    console.error('[resend] send trial-expiring error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    }
  }
}
