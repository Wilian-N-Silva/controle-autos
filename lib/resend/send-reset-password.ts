import { EMAIL_FROM, EMAIL_REPLY_TO_SUPPORT, resend } from './client'
import ResetPasswordEmail from './templates/reset-password'

type SendResetPasswordInput = {
  to: string
  resetUrl: string
  expiresInMinutes: number
}

export async function sendResetPasswordEmail(
  input: SendResetPasswordInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: input.to,
      replyTo: EMAIL_REPLY_TO_SUPPORT,
      subject: 'Redefinir sua senha — Controle.autos',
      react: ResetPasswordEmail({
        resetUrl: input.resetUrl,
        expiresInMinutes: input.expiresInMinutes,
      }),
    })

    if (error) {
      console.error('[resend] send reset-password error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    console.error('[resend] send reset-password error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    }
  }
}
