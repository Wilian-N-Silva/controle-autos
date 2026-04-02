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
