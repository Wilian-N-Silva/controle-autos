import { timingSafeEqual } from 'crypto'

export function isValidInternalToken(
  expectedToken: string | null | undefined,
  candidateToken: string | null | undefined,
): boolean {
  if (!expectedToken) {
    return false
  }

  const candidate = candidateToken ?? ''
  const candidateBuffer = Buffer.from(candidate)
  const expectedBuffer = Buffer.from(expectedToken)

  return (
    candidateBuffer.length === expectedBuffer.length &&
    timingSafeEqual(candidateBuffer, expectedBuffer)
  )
}
