function getAsaasBase() {
  return process.env.ASAAS_SANDBOX === 'true'
    ? 'https://sandbox.asaas.com/api/v3'
    : 'https://api.asaas.com/api/v3'
}

function getAsaasKey() {
  const key = process.env.ASAAS_API_KEY
  if (!key) throw new Error('ASAAS_API_KEY env var is not set')
  return key
}

async function asaasFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${getAsaasBase()}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      access_token: getAsaasKey(),
      'User-Agent': 'controle-autos/1.0',
      ...options.headers,
    },
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Asaas API error ${res.status}: ${body}`)
  }

  return res.json() as Promise<T>
}

// --- Customers ---

export async function createCustomer(data: {
  name: string
  cpfCnpj: string
  email?: string
  phone?: string
  externalReference?: string
}) {
  return asaasFetch<{ id: string }>('/customers', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getCustomer(customerId: string) {
  return asaasFetch<{
    id: string
    name: string
    cpfCnpj: string
    email: string | null
    phone: string | null
  }>(`/customers/${customerId}`)
}

// --- Subscriptions ---

export async function createSubscription(data: {
  customer: string
  billingType: string
  value: number
  cycle: string
  description: string
  externalReference: string
  nextDueDate: string
}) {
  return asaasFetch<{
    id: string
    status: string
    nextDueDate: string
  }>('/subscriptions', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getSubscription(subscriptionId: string) {
  return asaasFetch<{
    id: string
    customer: string
    status: string
    value: number
    cycle: string
    billingType: string
    nextDueDate: string
    description: string
    externalReference: string | null
  }>(`/subscriptions/${subscriptionId}`)
}

export async function updateSubscription(
  subscriptionId: string,
  data: { value?: number; billingType?: string },
) {
  return asaasFetch<{ id: string; status: string; value: number }>(
    `/subscriptions/${subscriptionId}`,
    { method: 'POST', body: JSON.stringify(data) },
  )
}

export async function cancelSubscription(subscriptionId: string) {
  return asaasFetch<{ id: string; deleted: boolean }>(
    `/subscriptions/${subscriptionId}`,
    { method: 'DELETE' },
  )
}

// --- Payments ---

export async function createPayment(data: {
  customer: string
  billingType: string
  value: number
  dueDate: string
  description: string
  externalReference?: string
}) {
  return asaasFetch<{
    id: string
    status: string
    invoiceUrl: string | null
    bankSlipUrl: string | null
  }>('/payments', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getSubscriptionPayments(subscriptionId: string) {
  return asaasFetch<{
    data: {
      id: string
      status: string
      value: number
      billingType: string
      invoiceUrl: string | null
      bankSlipUrl: string | null
      dueDate: string
    }[]
  }>(`/subscriptions/${subscriptionId}/payments`)
}

export async function listCustomerPayments(
  customerId: string,
  opts: { status?: string; limit?: number; offset?: number } = {},
) {
  const params = new URLSearchParams({ customer: customerId })
  if (opts.status) params.set('status', opts.status)
  if (opts.limit != null) params.set('limit', String(opts.limit))
  if (opts.offset != null) params.set('offset', String(opts.offset))
  return asaasFetch<{
    data: {
      id: string
      status: string
      value: number
      dueDate: string
      invoiceUrl: string | null
    }[]
    totalCount: number
    hasMore: boolean
  }>(`/payments?${params.toString()}`)
}

const OVERDUE_STATUSES = new Set([
  'OVERDUE',
  'DUNNING_REQUESTED',
  'DUNNING_RECEIVED',
])

const CHARGEBACK_STATUSES = new Set([
  'CHARGEBACK_REQUESTED',
  'CHARGEBACK_DISPUTE',
  'AWAITING_CHARGEBACK_REVERSAL',
])

export type OutstandingDebt = {
  hasDebt: boolean
  reason: 'overdue' | 'chargeback' | null
  count: number
  invoiceUrl: string | null
}

export async function getOutstandingDebt(
  customerId: string,
): Promise<OutstandingDebt> {
  const res = await listCustomerPayments(customerId, { limit: 100 })

  let overdueCount = 0
  let chargebackCount = 0
  let overdueInvoice: string | null = null
  let chargebackInvoice: string | null = null

  for (const p of res.data) {
    if (CHARGEBACK_STATUSES.has(p.status)) {
      chargebackCount++
      chargebackInvoice ??= p.invoiceUrl
    } else if (OVERDUE_STATUSES.has(p.status)) {
      overdueCount++
      overdueInvoice ??= p.invoiceUrl
    }
  }

  if (chargebackCount > 0) {
    return {
      hasDebt: true,
      reason: 'chargeback',
      count: chargebackCount,
      invoiceUrl: chargebackInvoice,
    }
  }
  if (overdueCount > 0) {
    return {
      hasDebt: true,
      reason: 'overdue',
      count: overdueCount,
      invoiceUrl: overdueInvoice,
    }
  }
  return { hasDebt: false, reason: null, count: 0, invoiceUrl: null }
}

export function formatOutstandingDebtMessage(debt: OutstandingDebt): string {
  if (debt.reason === 'chargeback') {
    return 'Há um chargeback em análise na sua conta. Entre em contato com o suporte para regularizar antes de continuar.'
  }
  if (debt.reason === 'overdue') {
    const plural = debt.count > 1 ? `${debt.count} faturas em atraso` : 'uma fatura em atraso'
    return `Identificamos ${plural}. Regularize o pagamento anterior para continuar.`
  }
  return ''
}
