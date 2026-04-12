import { isSafeCustomDomain, normalizeDomain } from '@/lib/security/domain'

export function buildStorefrontUrl(opts: {
  customDomain: string | null | undefined
  slug: string
  pathname?: string
}): string {
  const { customDomain, slug, pathname = '' } = opts
  const path = pathname
    ? pathname.startsWith('/')
      ? pathname
      : `/${pathname}`
    : ''

  if (customDomain && isSafeCustomDomain(customDomain)) {
    return `https://${normalizeDomain(customDomain)}${path}`
  }

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const protocol = rootDomain.includes('localhost') ? 'http' : 'https'
  return `${protocol}://${slug}.${rootDomain}${path}`
}
