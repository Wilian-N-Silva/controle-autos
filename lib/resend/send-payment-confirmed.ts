import { EMAIL_FROM_BILLING, EMAIL_REPLY_TO_BILLING, resend } from './client'
import PaymentConfirmedEmail from './templates/payment-confirmed'

type SendPaymentConfirmedInput = {
  to: string
  businessName: string
  amount: string
  dueDate: string
  dashboardUrl: string
}

export async function sendPaymentConfirmedEmail(
  input: SendPaymentConfirmedInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM_BILLING,
      to: input.to,
      replyTo: EMAIL_REPLY_TO_BILLING,
      subject: `Pagamento confirmado - ${input.businessName}`,
      react: PaymentConfirmedEmail({
        businessName: input.businessName,
        amount: input.amount,
        dueDate: input.dueDate,
        dashboardUrl: input.dashboardUrl,
      }),
    })

    if (error) {
      console.error('[resend] send payment-confirmed error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    console.error('[resend] send payment-confirmed error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    }
  }
}
