import { EMAIL_FROM_BILLING, EMAIL_REPLY_TO_BILLING, resend } from './client'
import PlanChangedEmail from './templates/plan-changed'

const planLabels: Record<string, string> = {
  test_drive: 'Test-drive',
  start: 'Start',
  turbo: 'Turbo',
}

type SendPlanChangedInput = {
  to: string
  businessName: string
  oldPlan: string
  newPlan: string
  dashboardUrl: string
}

export async function sendPlanChangedEmail(
  input: SendPlanChangedInput,
): Promise<{ success: boolean; error?: string }> {
  const oldLabel = planLabels[input.oldPlan] ?? input.oldPlan
  const newLabel = planLabels[input.newPlan] ?? input.newPlan

  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM_BILLING,
      to: input.to,
      replyTo: EMAIL_REPLY_TO_BILLING,
      subject: `Plano alterado: ${oldLabel} para ${newLabel}`,
      react: PlanChangedEmail({
        businessName: input.businessName,
        oldPlan: input.oldPlan,
        newPlan: input.newPlan,
        dashboardUrl: input.dashboardUrl,
      }),
    })

    if (error) {
      console.error('[resend] send plan-changed error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    console.error('[resend] send plan-changed error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    }
  }
}
