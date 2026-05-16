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
    apiFeedRouteSource,
    profileSchemaSource,
    plateLookupSource,
    helpArticlesSource,
    legalArticlesSource,
    envInitSource,
    vehicleDetailSource,
    themeVehicleDetailSource,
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
    read('lib/feed/vehicle-feed.ts'),
    read('app/api/feed/route.ts'),
    read('lib/schemas/profile.ts'),
    read('app/platform/(dashboard)/vehicles/actions-plate.ts'),
    read('lib/help/articles.ts'),
    read('lib/legal/articles.ts'),
    read('scripts/env-init.mjs'),
    read('app/s/[slug]/veiculo/[vehicleSlug]/page.tsx'),
    read('themes/default/veiculo/[vehicleSlug]/page.tsx'),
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
  assert.match(uploadPolicySource, /kind === 'favicon'/)
  assert.match(uploadPolicySource, /SVG_LOGO_TYPE/)
  assert.match(uploadPolicySource, /matchesUploadSignature/)
  assert.doesNotMatch(
    uploadPolicySource,
    /const RASTER_ALLOWED_TYPES = \[[\s\S]*image\/x-icon[\s\S]*\] as const\s+const FAVICON_ALLOWED_TYPES/,
  )
  assert.match(uploadRouteSource, /parseUploadKind\(formData\.get\('kind'\)\)/)
  assert.match(uploadRouteSource, /getAllowedUploadTypes\(kind\)/)
  assert.match(uploadRouteSource, /isSvgLogoUpload\(kind, file\.type\)/)
  assert.match(uploadRouteSource, /matchesUploadSignature\(kind, file\.type, raw\)/)
  assert.match(uploadRouteSource, /ext = 'ico'/)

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

  // Public XML feed follows storefront entitlement rules and exposes /api/feed by host
  assert.match(feedSource, /getStorefrontStatus\(tenant\)/)
  assert.match(feedSource, /status === 'unavailable'/)
  assert.match(feedSource, /'Cache-Control': cacheControl/)
  assert.match(apiFeedRouteSource, /resolveFeedSlugFromHost/)
  assert.match(middlewareSource, /'\/api\/feed'/)

  // Public branding assets must use controlled uploaded asset URLs
  assert.match(profileSchemaSource, /isControlledPublicAssetUrl/)
  assert.match(profileSchemaSource, /process\.env\.R2_PUBLIC_URL/)
  assert.match(profileSchemaSource, /optionalControlledPublicAssetUrl/)

  // Server-side plate lookup normalization and URL encoding
  assert.match(plateLookupSource, /normalizePlate/)
  assert.match(plateLookupSource, /encodeURIComponent\(normalizedPlate\)/)
  assert.match(plateLookupSource, /encodeURIComponent\(token\)/)

  // MDX article lookups validate URL params and never join them into paths directly
  assert.match(helpArticlesSource, /CONTENT_SEGMENT_PATTERN/)
  assert.match(helpArticlesSource, /findArticleFile/)
  assert.doesNotMatch(helpArticlesSource, /path\.join\(CONTENT_DIR, category, `\$\{slug\}\.mdx`\)/)
  assert.match(legalArticlesSource, /CONTENT_SLUG_PATTERN/)
  assert.match(legalArticlesSource, /findLegalArticleFile/)
  assert.doesNotMatch(legalArticlesSource, /path\.join\(CONTENT_DIR, `\$\{slug\}\.mdx`\)/)

  // env-init updates known keys without building a dynamic RegExp
  assert.doesNotMatch(envInitSource, /new RegExp/)
  assert.match(envInitSource, /normalizedLine\.startsWith\(prefix\)/)

  // JSON-LD uses the safe serializer without dangerouslySetInnerHTML
  for (const source of [vehicleDetailSource, themeVehicleDetailSource]) {
    assert.match(source, /serializeJsonForHtmlScript\(jsonLd\)/)
    assert.doesNotMatch(source, /dangerouslySetInnerHTML/)
  }

  console.log('Security checks passed.')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
