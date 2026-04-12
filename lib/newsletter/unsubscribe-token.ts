import { createHmac, timingSafeEqual } from 'crypto'

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30

function getSecretOrThrow(): string {
  const secret = process.env.NEWSLETTER_UNSUBSCRIBE_SECRET
  if (!secret) {
    throw new Error('NEWSLETTER_UNSUBSCRIBE_SECRET is required')
  }
  return secret
}

function getSecretOrNull(): string | null {
  return process.env.NEWSLETTER_UNSUBSCRIBE_SECRET ?? null
}

export function generateUnsubscribeToken(tenantId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      tid: tenantId,
      exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
    }),
  ).toString('base64url')
  const secret = getSecretOrThrow()
  const sig = createHmac('sha256', secret).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifyUnsubscribeToken(token: string): { tenantId: string } | null {
  const secret = getSecretOrNull()
  if (!secret) return null

  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [payload, sig] = parts
  const expectedSig = createHmac('sha256', secret).update(payload).digest('base64url')

  const sigBuffer = Buffer.from(sig)
  const expectedSigBuffer = Buffer.from(expectedSig)
  const validSig =
    sigBuffer.length === expectedSigBuffer.length &&
    timingSafeEqual(sigBuffer, expectedSigBuffer)

  if (!validSig) return null

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (!data.tid || typeof data.tid !== 'string') return null
    if (!data.exp || typeof data.exp !== 'number') return null
    if (data.exp < Math.floor(Date.now() / 1000)) return null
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
