import { createHmac } from 'crypto'

const SECRET = process.env.NEWSLETTER_UNSUBSCRIBE_SECRET || process.env.BETTER_AUTH_SECRET || 'controle-autos-unsubscribe'

export function generateUnsubscribeToken(tenantId: string): string {
  const payload = Buffer.from(JSON.stringify({ tid: tenantId })).toString('base64url')
  const sig = createHmac('sha256', SECRET).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifyUnsubscribeToken(token: string): { tenantId: string } | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [payload, sig] = parts
  const expectedSig = createHmac('sha256', SECRET).update(payload).digest('base64url')

  if (sig !== expectedSig) return null

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (!data.tid || typeof data.tid !== 'string') return null
    return { tenantId: data.tid }
  } catch {
    return null
  }
}

export function buildUnsubscribeUrl(tenantId: string): string {
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  const token = generateUnsubscribeToken(tenantId)
  return `${protocol}://${rootDomain}/api/newsletter/unsubscribe?token=${token}`
}
