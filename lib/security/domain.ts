const DOMAIN_PATTERN = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/

export function normalizeDomain(value: string): string {
  return value.trim().toLowerCase()
}

export function isValidDomain(value: string): boolean {
  return DOMAIN_PATTERN.test(value)
}

export function isSafeCustomDomain(value: string | null | undefined): boolean {
  if (!value) {
    return false
  }

  return isValidDomain(normalizeDomain(value))
}
