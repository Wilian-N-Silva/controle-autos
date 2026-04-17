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
    bearerTokenSource,
    webhookSource,
    renewCreditsSource,
    trialExpiringSource,
    middlewareSource,
    maskPlateSource,
    feedSource,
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
    read('lib/security/bearer-token.ts'),
    read('lib/asaas/webhook.ts'),
    read('app/api/cron/renew-credits/route.ts'),
    read('app/api/cron/trial-expiring/route.ts'),
    read('middleware.ts'),
    read('lib/security/mask-license-plate.ts'),
    read('app/api/feed/[slug]/route.ts'),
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

  // Bearer token helper — timing-safe via isValidInternalToken
  assert.match(bearerTokenSource, /isValidInternalToken/)
  assert.match(bearerTokenSource, /authorizationHeader\.slice\(BEARER_PREFIX\.length\)/)

  // Webhook Asaas uses timing-safe comparison
  assert.match(webhookSource, /isValidInternalToken\(process\.env\.ASAAS_WEBHOOK_TOKEN, token\)/)
  assert.doesNotMatch(webhookSource, /token === expected/)

  // Cron routes use isValidBearerToken, not raw !==
  assert.match(renewCreditsSource, /isValidBearerToken\(/)
  assert.doesNotMatch(renewCreditsSource, /authHeader !== `Bearer \$\{expected\}`/)
  assert.match(trialExpiringSource, /isValidBearerToken\(/)
  assert.doesNotMatch(trialExpiringSource, /authHeader !== `Bearer \$\{expected\}`/)

  // Middleware sets HSTS in production
  assert.match(middlewareSource, /Strict-Transport-Security/)
  assert.match(middlewareSource, /max-age=31536000; includeSubDomains; preload/)

  // License plate mask helper + applied in public XML feed
  assert.match(maskPlateSource, /'\*'\.repeat\(trimmed\.length - 1\) \+ trimmed\.slice\(-1\)/)
  assert.match(feedSource, /maskLicensePlate\(v\.licensePlate\)/)
  assert.doesNotMatch(feedSource, /escapeXml\(v\.licensePlate\)/)

  console.log('Security checks passed.')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
