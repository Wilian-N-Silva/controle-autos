import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()

async function read(relativePath) {
  return readFile(path.join(root, relativePath), 'utf8')
}

async function main() {
  const [
    safeJsonSource,
    internalTokenSource,
    domainResolveSource,
    domainSecuritySource,
    onboardingSource,
    uploadPolicySource,
    uploadRouteSource,
    sanitizeLogoSvgSource,
    publicAbuseSource,
    trackingScriptsSource,
  ] = await Promise.all([
    read('lib/security/safe-json.ts'),
    read('lib/security/internal-token.ts'),
    read('app/api/domains/resolve/route.ts'),
    read('lib/security/domain.ts'),
    read('app/platform/(auth)/onboarding/actions.ts'),
    read('lib/images/upload-policy.ts'),
    read('app/api/vehicles/upload/route.ts'),
    read('lib/images/sanitize-logo-svg.ts'),
    read('lib/security/public-abuse.ts'),
    read('app/s/[slug]/tracking-scripts.tsx'),
  ])

  assert.match(safeJsonSource, /\[<>&\\u2028\\u2029\]/)
  assert.match(safeJsonSource, /return '\\\\u003c'/)
  assert.match(safeJsonSource, /return '\\\\u003e'/)
  assert.match(safeJsonSource, /return '\\\\u0026'/)

  assert.match(internalTokenSource, /timingSafeEqual/)
  assert.match(domainResolveSource, /isValidInternalToken\(expectedToken, internalToken\)/)
  assert.match(domainResolveSource, /isSafeCustomDomain\(domain\)/)
  assert.doesNotMatch(domainResolveSource, /timingSafeEqual\(/)
  assert.match(domainSecuritySource, /const DOMAIN_PATTERN/)
  assert.match(domainSecuritySource, /export function isSafeCustomDomain/)
  assert.match(onboardingSource, /eq\(tenants\.ownerId, session\.user\.id\)/)

  assert.match(uploadPolicySource, /type UploadKind = 'photo' \| 'logo' \| 'favicon'/)
  assert.match(uploadPolicySource, /kind === 'logo'/)
  assert.match(uploadPolicySource, /SVG_LOGO_TYPE/)
  assert.match(uploadRouteSource, /parseUploadKind\(formData\.get\('kind'\)\)/)
  assert.match(uploadRouteSource, /getAllowedUploadTypes\(kind\)/)
  assert.match(uploadRouteSource, /isSvgLogoUpload\(kind, file\.type\)/)

  assert.match(sanitizeLogoSvgSource, /\.webp\(\{ quality: LOGO_QUALITY \}\)/)
  assert.match(sanitizeLogoSvgSource, /contentType: 'image\/webp'/)
  assert.match(sanitizeLogoSvgSource, /ext: 'webp'/)

  assert.match(trackingScriptsSource, /serializeJsonForHtmlScript/)
  assert.match(trackingScriptsSource, /encodeURIComponent\(config\.gaId\)/)
  assert.match(trackingScriptsSource, /gtag\('config',\$\{gaId\}\)/)
  assert.match(trackingScriptsSource, /fbq\('init',\$\{metaPixelId\}\)/)

  assert.match(publicAbuseSource, /const MIN_FORM_FILL_MS = 1500/)
  assert.match(publicAbuseSource, /if \(honeypot\?\.trim\(\)\)/)
  assert.match(publicAbuseSource, /lead_submit: \{ windowMs: 10 \* 60 \* 1000, maxHits: 3 \}/)
  assert.match(publicAbuseSource, /whatsapp_click: \{ windowMs: 60 \* 1000, maxHits: 8 \}/)
  assert.match(publicAbuseSource, /phone_click: \{ windowMs: 60 \* 1000, maxHits: 8 \}/)

  console.log('Security checks passed.')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
