import { resend, EMAIL_FROM } from './client'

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
  const isUpgrade = input.newPlan === 'turbo' || (input.newPlan === 'start' && input.oldPlan === 'test_drive')

  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: input.to,
      subject: `Plano alterado: ${oldLabel} → ${newLabel}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; background: #fff; padding: 24px; border-radius: 8px;">
          <h2 style="font-size: 20px; font-weight: 700; color: #1a1a2e; margin: 0 0 16px;">
            Plano ${isUpgrade ? 'atualizado' : 'alterado'}
          </h2>
          <p style="font-size: 14px; color: #374151; line-height: 22px;">
            O plano da <strong>${input.businessName}</strong> foi alterado com sucesso.
          </p>
          <div style="background: #f8f9fb; border-radius: 8px; padding: 16px; margin: 16px 0; text-align: center;">
            <span style="font-size: 14px; color: #6b7280;">${oldLabel}</span>
            <span style="font-size: 18px; color: #1a1a2e; margin: 0 12px;">→</span>
            <span style="font-size: 14px; color: #3b82f6; font-weight: 600;">${newLabel}</span>
          </div>
          <div style="text-align: center; margin: 20px 0;">
            <a href="${input.dashboardUrl}" style="display: inline-block; background: #3b82f6; color: #fff; font-size: 14px; font-weight: 600; padding: 10px 20px; border-radius: 6px; text-decoration: none;">
              Ver meu plano
            </a>
          </div>
          <hr style="border-color: #e5e7eb; margin: 16px 0;" />
          <p style="font-size: 12px; color: #9ca3af; line-height: 18px;">
            Você recebeu este e-mail porque houve uma alteração no plano da sua unidade no Controle.autos.
          </p>
        </div>
      `,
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
