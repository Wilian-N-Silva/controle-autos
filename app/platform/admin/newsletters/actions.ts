'use server'

import { db } from '@/db'
import { newsletters, tenants } from '@/db/schema'
import { user } from '@/db/schema/auth-schema'
import { requireAdmin } from '@/lib/auth/require-admin'
import { sendNewsletterEmail, type NewsletterRecipient } from '@/lib/resend/send-newsletter'
import { eq, and, desc, inArray } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

export type AudienceFilter = {
  type: 'all' | 'plan' | 'status'
  value?: string
}

async function getRecipients(filter: AudienceFilter): Promise<NewsletterRecipient[]> {
  const conditions = [eq(tenants.newsletterOptOut, false)]

  if (filter.type === 'plan' && filter.value) {
    conditions.push(eq(tenants.planTier, filter.value as typeof tenants.planTier.enumValues[number]))
  }

  if (filter.type === 'status' && filter.value) {
    conditions.push(eq(tenants.subscriptionStatus, filter.value as typeof tenants.subscriptionStatus.enumValues[number]))
  }

  const results = await db
    .select({
      tenantId: tenants.id,
      tenantEmail: tenants.email,
      ownerEmail: user.email,
    })
    .from(tenants)
    .innerJoin(user, eq(tenants.ownerId, user.id))
    .where(and(...conditions))

  const seen = new Set<string>()
  const recipients: NewsletterRecipient[] = []
  for (const row of results) {
    const email = row.tenantEmail || row.ownerEmail
    if (email && !seen.has(email)) {
      seen.add(email)
      recipients.push({ email, tenantId: row.tenantId })
    }
  }

  return recipients
}

export async function sendNewsletter(input: {
  subject: string
  body: string
  audience: AudienceFilter
}): Promise<{ success: boolean; recipientCount: number; error?: string }> {
  await requireAdmin()

  if (!input.subject.trim() || !input.body.trim()) {
    return { success: false, recipientCount: 0, error: 'Assunto e conteúdo são obrigatórios' }
  }

  const recipients = await getRecipients(input.audience)

  if (recipients.length === 0) {
    return { success: false, recipientCount: 0, error: 'Nenhum destinatário encontrado para este filtro' }
  }

  const audienceLabel =
    input.audience.type === 'all'
      ? 'all'
      : `${input.audience.type}:${input.audience.value}`

  const result = await sendNewsletterEmail({
    recipients,
    subject: input.subject.trim(),
    body: input.body.trim(),
  })

  // Persist to history regardless of partial failures
  await db.insert(newsletters).values({
    subject: input.subject.trim(),
    body: input.body.trim(),
    audience: audienceLabel,
    audienceFilter: input.audience as Record<string, string>,
    recipientCount: result.sent,
  })

  revalidatePath('/admin/newsletters')
  revalidatePath('/admin/newsletters/history')

  if (!result.success) {
    return {
      success: false,
      recipientCount: result.sent,
      error: result.error ?? 'Falha parcial no envio',
    }
  }

  return { success: true, recipientCount: result.sent }
}

export async function getNewsletterHistory(opts?: {
  page?: number
  perPage?: number
}) {
  await requireAdmin()

  const page = opts?.page ?? 1
  const perPage = opts?.perPage ?? 20

  const items = await db
    .select()
    .from(newsletters)
    .orderBy(desc(newsletters.sentAt))
    .limit(perPage)
    .offset((page - 1) * perPage)

  return items
}
