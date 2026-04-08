import { resend, EMAIL_FROM } from './client'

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
      from: EMAIL_FROM,
      to: input.to,
      subject: `Pagamento confirmado — ${input.businessName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; background: #fff; padding: 24px; border-radius: 8px;">
          <h2 style="font-size: 20px; font-weight: 700; color: #1a1a2e; margin: 0 0 16px;">Pagamento confirmado</h2>
          <p style="font-size: 14px; color: #374151; line-height: 22px;">
            O pagamento da <strong>${input.businessName}</strong> foi confirmado com sucesso.
          </p>
          <div style="background: #f0fdf4; border-radius: 8px; padding: 16px; margin: 16px 0;">
            <p style="font-size: 12px; color: #166534; text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 4px; font-weight: 600;">Valor</p>
            <p style="font-size: 18px; color: #166534; font-weight: 700; margin: 0;">R$ ${input.amount}</p>
            <p style="font-size: 12px; color: #166534; margin: 8px 0 0;">Vencimento: ${input.dueDate}</p>
          </div>
          <p style="font-size: 14px; color: #374151; line-height: 22px;">
            Seus créditos foram renovados e sua assinatura está ativa.
          </p>
          <div style="text-align: center; margin: 20px 0;">
            <a href="${input.dashboardUrl}" style="display: inline-block; background: #3b82f6; color: #fff; font-size: 14px; font-weight: 600; padding: 10px 20px; border-radius: 6px; text-decoration: none;">
              Acessar o painel
            </a>
          </div>
          <hr style="border-color: #e5e7eb; margin: 16px 0;" />
          <p style="font-size: 12px; color: #9ca3af; line-height: 18px;">
            Você recebeu este e-mail porque sua unidade possui assinatura ativa no Controle.autos.
          </p>
        </div>
      `,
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
