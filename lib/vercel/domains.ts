const VERCEL_API_TOKEN = process.env.VERCEL_API_TOKEN!
const VERCEL_PROJECT_ID = process.env.VERCEL_PROJECT_ID!
const VERCEL_TEAM_ID = process.env.VERCEL_TEAM_ID

function teamQuery() {
  return VERCEL_TEAM_ID ? `?teamId=${VERCEL_TEAM_ID}` : ''
}

async function vercelFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`https://api.vercel.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${VERCEL_API_TOKEN}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const body = await res.json()

  if (!res.ok) {
    const message = body?.error?.message || body?.message || `Vercel API error ${res.status}`
    throw new Error(message)
  }

  return body
}

export type VercelDomainConfig = {
  configuredBy: 'CNAME' | 'A' | 'http' | null
  misconfigured: boolean
}

export type VercelDomainVerification = {
  type: string
  domain: string
  value: string
  reason: string
}

export type VercelDomainInfo = {
  name: string
  verified: boolean
  verification?: VercelDomainVerification[]
}

/**
 * Add a domain to the Vercel project
 */
export async function addDomainToVercel(domain: string): Promise<VercelDomainInfo> {
  return vercelFetch(
    `/v10/projects/${VERCEL_PROJECT_ID}/domains${teamQuery()}`,
    {
      method: 'POST',
      body: JSON.stringify({ name: domain }),
    },
  )
}

/**
 * Remove a domain from the Vercel project
 */
export async function removeDomainFromVercel(domain: string): Promise<void> {
  await vercelFetch(
    `/v9/projects/${VERCEL_PROJECT_ID}/domains/${domain}${teamQuery()}`,
    { method: 'DELETE' },
  )
}

/**
 * Get domain configuration (checks if DNS is properly configured)
 */
export async function getDomainConfig(domain: string): Promise<VercelDomainConfig> {
  return vercelFetch(`/v6/domains/${domain}/config${teamQuery()}`)
}

/**
 * Verify a domain on the Vercel project (triggers verification check)
 */
export async function verifyDomainOnVercel(domain: string): Promise<VercelDomainInfo> {
  return vercelFetch(
    `/v9/projects/${VERCEL_PROJECT_ID}/domains/${domain}/verify${teamQuery()}`,
    { method: 'POST' },
  )
}

/**
 * Get domain info from the Vercel project
 */
export async function getDomainFromVercel(domain: string): Promise<VercelDomainInfo | null> {
  try {
    return await vercelFetch(
      `/v9/projects/${VERCEL_PROJECT_ID}/domains/${domain}${teamQuery()}`,
    )
  } catch {
    return null
  }
}
