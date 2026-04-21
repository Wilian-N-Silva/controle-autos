import { isValidInternalToken } from './internal-token'

const BEARER_PREFIX = 'Bearer '

export function isValidBearerToken(
  authorizationHeader: string | null | undefined,
  expectedToken: string | null | undefined,
): boolean {
  if (!authorizationHeader || !authorizationHeader.startsWith(BEARER_PREFIX)) {
    return false
  }
  return isValidInternalToken(
    expectedToken,
    authorizationHeader.slice(BEARER_PREFIX.length),
  )
}
