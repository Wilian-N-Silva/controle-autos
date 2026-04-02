import { NextRequest, NextResponse } from 'next/server'
import {
  verifyWebhookToken,
  isEventProcessed,
  persistEvent,
  markEventProcessed,
  handlePaymentConfirmed,
  handlePaymentOverdue,
  handleSubscriptionDeleted,
} from '@/lib/asaas'
import type { AsaasWebhookPayload } from '@/types'

export async function POST(request: NextRequest) {
  console.log('[webhook] POST /api/webhooks/asaas hit')

  // 1. Verify webhook token
  const token = request.headers.get('asaas-access-token')
  console.log('[webhook] Token present:', !!token)
  if (!verifyWebhookToken(token)) {
    console.log('[webhook] Token verification FAILED')
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let payload: AsaasWebhookPayload
  try {
    payload = (await request.json()) as AsaasWebhookPayload
  } catch {
    console.log('[webhook] Invalid JSON body')
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  console.log('[webhook] Event:', payload.event, '| ID:', payload.id)

  if (!payload.id || !payload.event) {
    return NextResponse.json({ error: 'Missing event data' }, { status: 400 })
  }

  // 2. Idempotency check
  const alreadyProcessed = await isEventProcessed(payload.id)
  if (alreadyProcessed) {
    return NextResponse.json({ status: 'already_processed' })
  }

  // 3. Persist raw event
  await persistEvent(payload, null)

  // 4. Handle event
  try {
    switch (payload.event) {
      case 'PAYMENT_CONFIRMED':
      case 'PAYMENT_RECEIVED':
        await handlePaymentConfirmed(payload)
        break
      case 'PAYMENT_OVERDUE':
        await handlePaymentOverdue(payload)
        break
      case 'SUBSCRIPTION_INACTIVATED':
      case 'SUBSCRIPTION_DELETED':
        await handleSubscriptionDeleted(payload)
        break
      default:
        // Event not handled, just persist for audit
        break
    }

    // 5. Mark as processed only on success
    await markEventProcessed(payload.id)
    return NextResponse.json({ status: 'ok' })
  } catch (error) {
    console.error(`[webhook] Error handling ${payload.event}:`, error)
    // Return 500 so Asaas retries the webhook
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 })
  }
}
