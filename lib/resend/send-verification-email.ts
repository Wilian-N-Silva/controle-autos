import { EMAIL_FROM, EMAIL_REPLY_TO_SUPPORT, resend } from './client'
import VerifyEmailTemplate from './templates/verify-email'

type SendVerificationEmailInput = {
  to: string
  url: string
}

export async function sendVerificationEmail(
  input: SendVerificationEmailInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: input.to,
      replyTo: EMAIL_REPLY_TO_SUPPORT,
      subject: 'Verifique seu e-mail — Controle.autos',
      react: VerifyEmailTemplate({
        verificationUrl: input.url,
      }),
    })

    if (error) {
      console.error('[resend] send verification error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    console.error('[resend] send verification error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    }
  }
}
