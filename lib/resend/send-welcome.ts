import { EMAIL_FROM, EMAIL_REPLY_TO_SUPPORT, resend } from './client'
import WelcomeEmail from './templates/welcome'

type SendWelcomeInput = {
  to: string
  businessName: string
  dashboardUrl: string
  storefrontUrl: string
}

export async function sendWelcomeEmail(
  input: SendWelcomeInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: input.to,
      replyTo: EMAIL_REPLY_TO_SUPPORT,
      subject: `Bem-vindo ao Controle.autos, ${input.businessName}!`,
      react: WelcomeEmail({
        businessName: input.businessName,
        dashboardUrl: input.dashboardUrl,
        storefrontUrl: input.storefrontUrl,
      }),
    })

    if (error) {
      console.error('[resend] send welcome error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    console.error('[resend] send welcome error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    }
  }
}
