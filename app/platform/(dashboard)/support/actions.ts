'use server'

import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { getTenant } from '@/lib/auth/get-tenant'
import { sendSupportTicket } from '@/lib/resend/send-support-ticket'

export type SupportActionState = {
  ok?: boolean
  error?: string
}

export async function submitSupportTicket(
  _prev: SupportActionState,
  formData: FormData,
): Promise<SupportActionState> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return { error: 'Sessão expirada. Faça login novamente.' }
  }

  const subject = String(formData.get('subject') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()

  if (subject.length < 3) return { error: 'Descreva brevemente o assunto.' }
  if (message.length < 10) {
    return { error: 'Explique sua dúvida com um pouco mais de detalhe.' }
  }
  if (subject.length > 200) return { error: 'Assunto muito longo.' }
  if (message.length > 5000) return { error: 'Mensagem muito longa.' }

  const { tenant } = await getTenant()

  const res = await sendSupportTicket({
    fromEmail: session.user.email ?? '',
    fromName: session.user.name ?? 'Usuário',
    tenantId: tenant.id,
    tenantSlug: tenant.slug,
    subject,
    message,
  })

  if (!res.success) {
    return { error: 'Não conseguimos enviar agora. Tente novamente em instantes.' }
  }

  return { ok: true }
}
