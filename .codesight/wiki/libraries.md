# Libraries

> **Navigation aid.** Library inventory extracted via AST. Read the source files listed here before modifying exported functions.

**103 library files** across 31 modules

## App (36 files)

- `app\components\storefront\format.ts` — formatBrl, normalizeSearch, formatMileage, formatStorefrontLocation, cleanBrazilPhone, formatShortPhone, …
- `app\platform\(auth)\onboarding\actions.ts` — checkSlug, getOnboardingState, saveOnboardingStep, saveOptionalStep, completeOnboarding, resetOnboardingForNewStore, …
- `app\platform\(dashboard)\vehicles\actions.ts` — createVehicle, updateVehicle, updateVehicleStatus, deleteVehicle, updateVehiclePhotos, getVehicles, …
- `app\platform\admin\tenants\actions.ts` — listTenants, getTenantDetails, updateTenantPlan, updateTenantStatus, updateSubscriptionMetadata, toggleDemoStore, …
- `app\platform\(dashboard)\settings\billing-actions.ts` — activateSubscription, cancelSubscriptionAction, reactivateSubscription, changePlanAction, getSubscriptionInfo, getSubscriptionStatus, …
- `app\platform\(dashboard)\leads\actions.ts` — getLeads, getNewLeadCount, getTenantVehiclesForFilter, updateLeadStatus, updateLeadNotes, updateLeadAssignment
- `app\platform\(dashboard)\settings\domains-actions.ts` — getDomains, getDomainEntitlement, addDomain, removeDomain, verifyDomain, VerifyResult
- `app\platform\(dashboard)\vehicles\actions-ai.ts` — generateDescription, generateDescriptionFromDraft, getCreditBalance, generatePostText, generateAiPostText, getSavedPostTexts
- `app\platform\(dashboard)\credits\actions.ts` — getCreditHistory, getCreditUsageChart, purchaseTopup, DailyUsage
- `app\platform\(dashboard)\vehicles\[id]\qr\format-helpers.ts` — formatBrl, formatKm, capitalize, buildShortLinkUrl
- `app\s\[slug]\actions.ts` — getTenantBySlug, getTenantStorefrontStatus, getPublicVehicles, getPublicVehicleBySlug
- `app\platform\(dashboard)\notification-actions.ts` — fetchNotifications, readNotification, readAllNotifications
- `app\platform\admin\newsletters\actions.ts` — sendNewsletter, getNewsletterHistory, AudienceFilter
- `app\platform\(auth)\signup\actions.ts` — signup, SignupState
- `app\platform\(dashboard)\settings\actions.ts` — updateProfile, updateTrackingTags
- `app\platform\(dashboard)\support\actions.ts` — submitSupportTicket, SupportActionState
- `app\platform\(dashboard)\vehicles\actions-plate.ts` — lookupPlate, LookupPlateResult
- `app\s\[slug]\track-actions.ts` — trackWhatsAppClick, trackPhoneClick
- `app\api\cron\renew-credits\route.ts` — GET
- `app\api\cron\trial-expiring\route.ts` — GET
- `app\api\domains\canonical\route.ts` — GET
- `app\api\domains\resolve\route.ts` — GET
- `app\api\feed\route.ts` — GET
- `app\api\feed\[slug]\route.ts` — GET
- `app\api\newsletter\unsubscribe\route.ts` — GET
- _…and 11 more files_

## Resend (9 files)

- `lib\resend\send-newsletter.ts` — sendNewsletterEmail, NewsletterRecipient
- `lib\resend\send-lead-notification.ts` — sendLeadNotification
- `lib\resend\send-payment-confirmed.ts` — sendPaymentConfirmedEmail
- `lib\resend\send-plan-changed.ts` — sendPlanChangedEmail
- `lib\resend\send-reset-password.ts` — sendResetPasswordEmail
- `lib\resend\send-support-ticket.ts` — sendSupportTicket
- `lib\resend\send-trial-expiring.ts` — sendTrialExpiringEmail
- `lib\resend\send-verification-email.ts` — sendVerificationEmail
- `lib\resend\send-welcome.ts` — sendWelcomeEmail

## Security (7 files)

- `lib\security\domain.ts` — normalizeDomain, isValidDomain, isSafeCustomDomain
- `lib\security\public-abuse.ts` — getPublicClientContext, enforcePublicActionRateLimit, isLikelyAutomatedLeadSubmission
- `lib\security\audit.ts` — logSecurityEvent, logOperationalEvent
- `lib\security\bearer-token.ts` — isValidBearerToken
- `lib\security\internal-token.ts` — isValidInternalToken
- `lib\security\mask-license-plate.ts` — maskLicensePlate
- `lib\security\safe-json.ts` — serializeJsonForHtmlScript

## Entitlements (5 files)

- `lib\entitlements\plans.ts` — getEntitlements, CrmMode, PostTemplateMode, MetricsMode, PlateSearchCycle, PlanEntitlements, …
- `lib\entitlements\trial.ts` — isTrialActive, isTrialExpired, isInGracePeriod, isDataRetentionExpired, isReadOnly, assertNotReadOnly, …
- `lib\entitlements\plate-search.ts` — getPlateSearchBalance, resetPlateSearchCycleIfNeeded, assertCanSearchPlate, consumePlateSearch, PlateSearchBalance
- `lib\entitlements\pricing.ts` — getPlanPrice, PLAN_LABELS, UPSELL_PRICES
- `lib\entitlements\storefront.ts` — getStorefrontStatus, isStorefrontAvailable, StorefrontStatus

## Credits (4 files)

- `lib\credits\client.ts` — refreshCreditBadge, CREDIT_UPDATE_EVENT
- `lib\credits\balance.ts` — getBalance
- `lib\credits\debit.ts` — debitCredits
- `lib\credits\renewal.ts` — renewMonthlyCredits

## Analytics (3 files)

- `lib\analytics\client-events.ts` — emitClientFunnelEvent
- `lib\analytics\funnel.ts` — trackFunnelEvent
- `lib\analytics\track.ts` — track

## Auth (3 files)

- `lib\auth\password-validation.ts` — validatePassword, PasswordRuleKey, PasswordRule, PasswordValidationResult, PASSWORD_MIN_LENGTH, PASSWORD_RULES
- `lib\auth\get-tenant.ts` — getTenant
- `lib\auth\require-admin.ts` — requireAdmin

## Images (3 files)

- `lib\images\upload-policy.ts` — parseUploadKind, getAllowedUploadTypes, isSvgLogoUpload, matchesUploadSignature, UploadKind
- `lib\images\optimize.ts` — optimizeImage
- `lib\images\sanitize-logo-svg.ts` — sanitizeLogoSvg

## Tenant (3 files)

- `lib\tenant\public-url.ts` — getTenantCustomDomain, getStorefrontUrl
- `lib\tenant\url-builder.ts` — buildTenantHostname, buildStorefrontUrl
- `lib\tenant\feed-host.ts` — resolveFeedSlugFromHost

## Themes (3 files)

- `themes\default\actions.ts` — getTenantBySlug, getTenantStorefrontStatus, getPublicVehicles, getPublicVehicleBySlug
- `themes\default\track-actions.ts` — trackWhatsAppClick, trackPhoneClick
- `themes\default\lead-actions.ts` — submitLead

## Asaas (2 files)

- `lib\asaas\client.ts` — createCustomer, getCustomer, createSubscription, getSubscription, updateSubscription, cancelSubscription, …
- `lib\asaas\webhook.ts` — verifyWebhookToken, isEventProcessed, persistEvent, markEventProcessed, handlePaymentConfirmed, handlePaymentOverdue, …

## Help (2 files)

- `lib\help\articles.ts` — getAllArticles, getArticlesByCategory, getArticle, getSearchIndex, ArticleMeta, Article
- `lib\help\categories.ts` — getCategoryBySlug, HelpCategory, HELP_CATEGORIES

## Prompts (2 files)

- `lib\prompts\build-post-prompt.ts` — buildPostPrompt, BuildPostPromptInput, BuildPostPromptResult, POST_PROMPT_VERSION, POST_ANGLES
- `lib\prompts\build-description-prompt.ts` — buildDescriptionPrompt

## R2 (2 files)

- `lib\r2\delete.ts` — deleteFromR2, extractR2Key
- `lib\r2\upload.ts` — uploadToR2

## Tests (2 files)

- `tests\e2e\helpers\auth.ts` — verifyUserEmail, findUserByEmail
- `tests\e2e\helpers\db.ts` — resetDatabase

## Utils (2 files)

- `lib\utils\vehicle.ts` — generateShortCode, generateSlug, generateTitle
- `lib\utils\cn.ts` — cn

## Ai (1 files)

- `lib\ai\pricing.ts` — calculateCostUsd, AI_PRICING_LAST_UPDATED

## Cache-brand-logo.ts (1 files)

- `lib\cache-brand-logo.ts` — cacheBrandLogo

## Cnpj (1 files)

- `lib\cnpj\index.ts` — normalizeCnpj, formatCnpjMask, isValidCnpj, hasValidCnpjShape, isAlphanumericCnpj

## Feed (1 files)

- `lib\feed\vehicle-feed.ts` — buildVehicleFeedResponse

## Hooks (1 files)

- `lib\hooks\use-browser-notifications.ts` — useBrowserNotifications

## Legal (1 files)

- `lib\legal\articles.ts` — getAllLegalArticles, getLegalArticle, LegalArticleMeta, LegalArticle

## Middleware.ts (1 files)

- `middleware.ts` — middleware, config

## Newsletter (1 files)

- `lib\newsletter\unsubscribe-token.ts` — generateUnsubscribeToken, verifyUnsubscribeToken, buildUnsubscribeUrl

## Notifications (1 files)

- `lib\notifications\index.ts` — createNotification, getNotifications, getUnreadCount, markAsRead, markAllAsRead

## Plans (1 files)

- `lib\plans\enforcement.ts` — getActiveVehicleCount, getVehicleCapacity, assertCanAddVehicle, VehicleCapacity

## Storefront (1 files)

- `lib\storefront\theme.ts` — getStorefrontTheme, buildStorefrontThemeStyle

## Templates (1 files)

- `lib\templates\post-template.ts` — renderPostTemplate

## Transform (1 files)

- `lib\transform\plate-to-vehicle.ts` — plateResponseToVehicle, PlateTransformResult

## Vercel (1 files)

- `lib\vercel\domains.ts` — addDomainToVercel, removeDomainFromVercel, getDomainConfig, verifyDomainOnVercel, getDomainFromVercel, VercelDomainConfig, …

## Viacep.ts (1 files)

- `lib\viacep.ts` — fetchAddressByCep, ViaCepResponse

---
_Back to [overview.md](./overview.md)_