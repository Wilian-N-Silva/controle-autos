# controle-autos — AI Context Map

> **Stack:** next-app | drizzle | react | typescript

> 11 routes | 6 models | 150 components | 103 lib files | 47 env vars | 6 middleware | 18% test coverage
> **Token savings:** this file is ~11.500 tokens. Without it, AI exploration would cost ~100.400 tokens. **Saves ~88.900 tokens per conversation.**
> **Last scanned:** 2026-04-21 15:33 — re-run after significant changes

---

# Routes

- `GET` `/api/cron/renew-credits` → out: { error } [auth, db]
- `GET` `/api/cron/trial-expiring` → out: { error } [auth, db, email]
- `GET` `/api/domains/canonical` → out: { domain } [auth, db, cache]
- `GET` `/api/domains/resolve` → out: { slug } [auth, db, cache]
- `GET` `/api/feed` [cache]
- `GET` `/api/feed/[slug]` params(slug)
- `GET` `/api/newsletter/unsubscribe` [auth, db]
- `POST` `/api/profile/upload` → out: { error } [auth, upload]
- `POST` `/api/vehicles/upload` → out: { error } [auth, db, upload]
- `POST` `/api/webhooks/asaas` → out: { error } [auth, payment]
- `GET` `/v/[code]` params(code) [db]

---

# Schema

### user
- id: uuid (pk)
- name: text (required)
- email: text (unique, required)
- emailVerified: boolean (required, default)
- twoFactorEnabled: boolean (default)
- image: text
- role: text (default, required)

### session
- id: text (pk)
- expiresAt: timestamp (required)
- token: text (unique, required)
- ipAddress: text
- userAgent: text
- userId: uuid (fk, required)
- _relations_: userId -> user.id

### account
- id: uuid (pk)
- accountId: text (required, fk)
- providerId: text (required, fk)
- userId: uuid (fk, required)
- accessToken: text
- refreshToken: text
- idToken: text
- accessTokenExpiresAt: timestamp
- refreshTokenExpiresAt: timestamp
- scope: text
- password: text
- _relations_: userId -> user.id

### verification
- id: uuid (pk)
- identifier: text (required)
- value: text (required)
- expiresAt: timestamp (required)

### rate_limit
- id: text (pk)
- key: text (unique)
- count: integer
- lastRequest: bigint

### two_factor
- id: text (pk)
- secret: text (required)
- backupCodes: text (required)
- userId: uuid (fk, required)
- _relations_: userId -> user.id

---

# Components

- **HelpDocsNav** — props: articles, activeCategory, activeSlug — `app\(marketing)\ajuda\help-docs-nav.tsx`
- **HelpHeader** — `app\(marketing)\ajuda\help-header.tsx`
- **HelpSearch** [client] — props: articles — `app\(marketing)\ajuda\help-search.tsx`
- **HelpHomePage** — `app\(marketing)\ajuda\page.tsx`
- **CategoryPage** — props: params — `app\(marketing)\ajuda\[categoria]\page.tsx`
- **ArticlePage** — props: params — `app\(marketing)\ajuda\[categoria]\[slug]\page.tsx`
- **RootLayout** — `app\(marketing)\layout.tsx`
- **LegalPage** — props: params — `app\(marketing)\legal\[slug]\page.tsx`
- **LandingPage** — `app\(marketing)\page.tsx`
- **FAQSection** — `app\(marketing)\sections\faq\faq.tsx`
- **FaqCard** — props: data — `app\(marketing)\sections\faq\faqCard.tsx`
- **Footer** — `app\(marketing)\sections\footer\footer.tsx`
- **FoundersSection** — `app\(marketing)\sections\founders\founders.tsx`
- **LPHeader** — `app\(marketing)\sections\header\header.tsx`
- **HelpSection** — `app\(marketing)\sections\help\help.tsx`
- **HeroSection** — `app\(marketing)\sections\hero\hero.tsx`
- **PlanCard** — props: cardIndex, data — `app\(marketing)\sections\plans\planCard.tsx`
- **PlansSection** — `app\(marketing)\sections\plans\plans.tsx`
- **ShowcaseSection** — `app\(marketing)\sections\showcase\showcase.tsx`
- **LPSolutionCard** — props: data — `app\(marketing)\sections\solutions\solutionCard.tsx`
- **SolutionSection** — `app\(marketing)\sections\solutions\solutions.tsx`
- **PreviewLayout** — `app\(preview)\layout.tsx`
- **StorefrontPreviewPage** — props: searchParams — `app\(preview)\storefront-preview\page.tsx`
- **CreditBadge** [client] — `app\components\credit-badge.tsx`
- **DashBoardHeader** [client] — `app\components\DashboardHeader.tsx`
- **LeadBadge** [client] — `app\components\lead-badge.tsx`
- **MarketingTags** — `app\components\marketing-tags.tsx`
- **MarketingTagsNoscript** — `app\components\marketing-tags.tsx`
- **Callout** — props: type — `app\components\mdx\callout.tsx`
- **RelatedArticles** — props: slugs — `app\components\mdx\related-articles.tsx`
- **Steps** — `app\components\mdx\steps.tsx`
- **Video** — props: url — `app\components\mdx\video.tsx`
- **Modal** [client] — props: open, onClose, title, size — `app\components\modal.tsx`
- **NotificationDropdown** [client] — `app\components\notification-dropdown.tsx`
- **StorefrontHeader** [client] — props: tenant, homeHref — `app\components\storefront\storefront-chrome.tsx`
- **StorefrontFooter** [client] — props: tenant — `app\components\storefront\storefront-chrome.tsx`
- **StorefrontHomeView** [client] — props: tenant, vehicles, query, statusFilter, vehiclePathBase, previewMode, onQueryChange, onStatusFilterChange — `app\components\storefront\storefront-home-view.tsx`
- **StorefrontPhotoGallery** [client] — props: photos, alt — `app\components\storefront\storefront-photo-gallery.tsx`
- **StorefrontPreviewClient** [client] — props: initialColor, initialLogoUrl, initialBusinessName — `app\components\storefront\storefront-preview-client.tsx`
- **StorefrontVehicleDetailView** [client] — props: tenant, vehicle, backHref, previewMode — `app\components\storefront\storefront-vehicle-detail-view.tsx`
- **UpgradeBanner** [client] — `app\components\upgrade-banner.tsx`
- **ForgotPasswordPage** [client] — `app\platform\(auth)\forgot-password\page.tsx`
- **LoginPage** [client] — `app\platform\(auth)\login\page.tsx`
- **OnboardingPage** [client] — `app\platform\(auth)\onboarding\page.tsx`
- **StepActivation** [client] — props: onRegisterVehicle, onSkip — `app\platform\(auth)\onboarding\steps\step-activation.tsx`
- **StepBranding** [client] — props: data, onNext, onSkip — `app\platform\(auth)\onboarding\steps\step-branding.tsx`
- **StepCommunication** [client] — props: data, onNext — `app\platform\(auth)\onboarding\steps\step-communication.tsx`
- **StepContext** [client] — props: data, onNext, onSkip — `app\platform\(auth)\onboarding\steps\step-context.tsx`
- **StepProfile** [client] — props: data, onNext — `app\platform\(auth)\onboarding\steps\step-profile.tsx`
- **StepStore** [client] — props: data, onNext — `app\platform\(auth)\onboarding\steps\step-store.tsx`
- **ResetPasswordPage** — props: searchParams — `app\platform\(auth)\reset-password\page.tsx`
- **ResetPasswordForm** [client] — props: token — `app\platform\(auth)\reset-password\reset-password-form.tsx`
- **SignupPage** [client] — `app\platform\(auth)\signup\page.tsx`
- **VerifyEmailPage** [client] — `app\platform\(auth)\verify-email\page.tsx`
- **AnalyticsClient** [client] — props: initialData, initialPeriod — `app\platform\(dashboard)\analytics\analytics-client.tsx`
- **AnalyticsPage** — `app\platform\(dashboard)\analytics\page.tsx`
- **CreditChart** [client] — props: data — `app\platform\(dashboard)\credits\credit-chart.tsx`
- **CreditsPage** — `app\platform\(dashboard)\credits\page.tsx`
- **TopupSection** [client] — props: planTier — `app\platform\(dashboard)\credits\topup-section.tsx`
- **FinancePage** — `app\platform\(dashboard)\finance\page.tsx`
- **DashboardLayout** — `app\platform\(dashboard)\layout.tsx`
- **LeadDetailModal** [client] — props: lead, open, onClose — `app\platform\(dashboard)\leads\lead-detail-modal.tsx`
- **LeadFilters** [client] — props: vehicles — `app\platform\(dashboard)\leads\lead-filters.tsx`
- **LeadKanban** [client] — props: leads — `app\platform\(dashboard)\leads\lead-kanban.tsx`
- **LeadRow** [client] — props: lead — `app\platform\(dashboard)\leads\lead-row.tsx`
- **LeadsPage** — props: searchParams — `app\platform\(dashboard)\leads\page.tsx`
- **DashboardPage** — `app\platform\(dashboard)\page.tsx`
- **TwoFactorSection** [client] — `app\platform\(dashboard)\profile\2fa-section.tsx`
- **ProfilePage** — `app\platform\(dashboard)\profile\page.tsx`
- **PasswordSection** [client] — `app\platform\(dashboard)\profile\password-section.tsx`
- **ProfileClient** [client] — props: user, stores — `app\platform\(dashboard)\profile\profile-client.tsx`
- **BillingSection** [client] — props: tenant, paymentLink — `app\platform\(dashboard)\settings\billing-section.tsx`
- **DomainsSection** [client] — props: initialDomains, tenantSlug — `app\platform\(dashboard)\settings\domains-section.tsx`
- **SettingsPage** — props: searchParams — `app\platform\(dashboard)\settings\page.tsx`
- **ProfileSection** [client] — props: tenant — `app\platform\(dashboard)\settings\profile-section.tsx`
- **SettingsTabs** [client] — props: active — `app\platform\(dashboard)\settings\settings-tabs.tsx`
- **TrackingTagsSection** [client] — props: config — `app\platform\(dashboard)\settings\tracking-tags-section.tsx`
- **SupportPage** — `app\platform\(dashboard)\support\page.tsx`
- **SupportForm** [client] — `app\platform\(dashboard)\support\support-form.tsx`
- **LicensePlate** — props: value, onChange — `app\platform\(dashboard)\vehicles\new\licensePlate.tsx`
- **NewVehiclePage** — `app\platform\(dashboard)\vehicles\new\page.tsx`
- **StepOptions** — props: onUpdate, onNext, onBack, initialData, allData — `app\platform\(dashboard)\vehicles\new\steps\StepOptions.tsx`
- **StepPhotos** — props: onUpdate, onNext, onBack, initialData — `app\platform\(dashboard)\vehicles\new\steps\StepPhotos.tsx`
- **StepPlate** — props: onUpdate, onNext, initialData — `app\platform\(dashboard)\vehicles\new\steps\StepPlate.tsx`
- **StepPricing** — props: onUpdate, onNext, onBack, initialData — `app\platform\(dashboard)\vehicles\new\steps\StepPricing.tsx`
- **StepReview** — props: onBack, goToStep, initialData, mode, vehicleId — `app\platform\(dashboard)\vehicles\new\steps\StepReview.tsx`
- **VehicleConfirmationCard** — props: data, loading, isImported — `app\platform\(dashboard)\vehicles\new\vehicleConfirmationCard.tsx`
- **VehicleConfirmationCardLoading** — `app\platform\(dashboard)\vehicles\new\vehicleConfirmationCardLoading.tsx`
- **VehicleWizard** [client] — props: mode, externalData, vehicleId — `app\platform\(dashboard)\vehicles\new\wizard.tsx`
- **VehiclesPage** — `app\platform\(dashboard)\vehicles\page.tsx`
- **VehicleCard** — props: vehicle, tenantSlug, customDomain — `app\platform\(dashboard)\vehicles\vehicle-card.tsx`
- **VehicleListClient** [client] — props: vehicles, tenantSlug, customDomain — `app\platform\(dashboard)\vehicles\vehicle-list-client.tsx`
- **AiActionsClient** [client] — props: vehicleId, currentDescription, savedTexts — `app\platform\(dashboard)\vehicles\[id]\ai-actions-client.tsx`
- **VehicleDetailClient** [client] — props: vehicleId, currentStatus — `app\platform\(dashboard)\vehicles\[id]\detail-client.tsx`
- **EditVehiclePage** — props: params — `app\platform\(dashboard)\vehicles\[id]\edit\page.tsx`
- **VehicleDetailPage** — props: params — `app\platform\(dashboard)\vehicles\[id]\page.tsx`
- **PhotoManager** [client] — props: vehicleId, initialPhotos — `app\platform\(dashboard)\vehicles\[id]\photo-manager.tsx`
- **QrPrintPage** — props: params — `app\platform\(dashboard)\vehicles\[id]\qr\page.tsx`
- **PdfViewer** [client] — props: vehicle, qrUrl, templateName — `app\platform\(dashboard)\vehicles\[id]\qr\pdf-viewer.tsx`
- **QrPrintClient** [client] — props: vehicle — `app\platform\(dashboard)\vehicles\[id]\qr\qr-print-client.tsx`
- **QrSvg** — props: value, size — `app\platform\(dashboard)\vehicles\[id]\qr\qr-svg.tsx`
- **Classico** — props: vehicle, qrUrl — `app\platform\(dashboard)\vehicles\[id]\qr\templates\classico.tsx`
- **Etiqueta** — props: vehicle, qrUrl — `app\platform\(dashboard)\vehicles\[id]\qr\templates\etiqueta.tsx`
- **Vitrine** — props: vehicle, qrUrl — `app\platform\(dashboard)\vehicles\[id]\qr\templates\vitrine.tsx`
- **OnboardingModal** [client] — `app\platform\(dashboard)\_components\onboarding-modal.tsx`
- **AdminSidebar** [client] — `app\platform\admin\admin-sidebar.tsx`
- **AdminAiPage** — `app\platform\admin\ai\page.tsx`
- **AdminLayout** — `app\platform\admin\layout.tsx`
- **NewsletterHistoryPage** — `app\platform\admin\newsletters\history\page.tsx`
- **NewsletterForm** [client] — `app\platform\admin\newsletters\newsletter-form.tsx`
- **NewslettersPage** — `app\platform\admin\newsletters\page.tsx`
- **AdminOverviewPage** — `app\platform\admin\page.tsx`
- **TenantsPage** — props: searchParams — `app\platform\admin\tenants\page.tsx`
- **TenantFilters** [client] — props: search, plan, status — `app\platform\admin\tenants\tenant-filters.tsx`
- **TenantDetailPage** — props: params — `app\platform\admin\tenants\[id]\page.tsx`
- **TenantActions** [client] — props: tenantId, currentPlan, currentStatus, isDemo, subscriptionMeta — `app\platform\admin\tenants\[id]\tenant-actions.tsx`
- **RootLayout** — `app\platform\layout.tsx`
- **ConsentTracking** [client] — props: config — `app\s\[slug]\consent-tracking.tsx`
- **TenantLayout** — props: params — `app\s\[slug]\layout.tsx`
- **LeadForm** [client] — props: slug, vehicleId — `app\s\[slug]\lead-form.tsx`
- **StorePage** — props: params, searchParams — `app\s\[slug]\page.tsx`
- **PhoneCta** [client] — props: phone, slug, vehicleId — `app\s\[slug]\phone-cta.tsx`
- **StoreUnavailable** — props: businessName — `app\s\[slug]\store-unavailable.tsx`
- **StorefrontWhatsAppCta** [client] — props: phone, slug — `app\s\[slug]\storefront-whatsapp-cta.tsx`
- **TrackingScripts** — props: config — `app\s\[slug]\tracking-scripts.tsx`
- **VehicleDetailPage** — props: params — `app\s\[slug]\veiculo\[vehicleSlug]\page.tsx`
- **WhatsAppCta** [client] — props: phone, vehicleTitle, slug, vehicleId — `app\s\[slug]\whatsapp-cta.tsx`
- **TenantProvider** [client] — props: value — `lib\contexts\tenant-context.tsx`
- **EmailLayout** — props: preview, title, eyebrow, footer — `lib\resend\templates\components.tsx`
- **EmailButton** — props: href, variant — `lib\resend\templates\components.tsx`
- **EmailCard** — props: tone — `lib\resend\templates\components.tsx`
- **Field** — props: label, value — `lib\resend\templates\components.tsx`
- **Paragraph** — `lib\resend\templates\components.tsx`
- **SmallText** — `lib\resend\templates\components.tsx`
- **NewLeadEmail** — props: leadName, leadPhone, leadEmail, leadMessage, vehicleTitle, dashboardUrl — `lib\resend\templates\new-lead.tsx`
- **NewsletterEmail** — props: subject, body, unsubscribeUrl — `lib\resend\templates\newsletter.tsx`
- **PaymentConfirmedEmail** — props: businessName, amount, dueDate, dashboardUrl — `lib\resend\templates\payment-confirmed.tsx`
- **PlanChangedEmail** — props: businessName, oldPlan, newPlan, dashboardUrl — `lib\resend\templates\plan-changed.tsx`
- **ResetPasswordEmail** — props: resetUrl, expiresInMinutes — `lib\resend\templates\reset-password.tsx`
- **TrialExpiringEmail** — props: businessName, daysLeft, billingUrl — `lib\resend\templates\trial-expiring.tsx`
- **VerifyEmailTemplate** — props: verificationUrl — `lib\resend\templates\verify-email.tsx`
- **WelcomeEmail** — props: businessName, dashboardUrl, storefrontUrl — `lib\resend\templates\welcome.tsx`
- **TenantLayout** — props: params — `themes\default\layout.tsx`
- **LeadForm** [client] — props: slug, vehicleId — `themes\default\lead-form.tsx`
- **StorePage** — props: params, searchParams — `themes\default\page.tsx`
- **PhoneCta** [client] — props: phone, slug, vehicleId — `themes\default\phone-cta.tsx`
- **StoreUnavailable** — props: businessName — `themes\default\store-unavailable.tsx`
- **TrackingScripts** — props: config — `themes\default\tracking-scripts.tsx`
- **VehicleDetailPage** — props: params — `themes\default\veiculo\[vehicleSlug]\page.tsx`
- **WhatsAppCta** [client] — props: phone, vehicleTitle, slug, vehicleId — `themes\default\whatsapp-cta.tsx`

---

# Libraries

- `app\api\cron\renew-credits\route.ts` — function GET: (request) => void
- `app\api\cron\trial-expiring\route.ts` — function GET: (request) => void
- `app\api\domains\canonical\route.ts` — function GET: (request) => void
- `app\api\domains\resolve\route.ts` — function GET: (request) => void
- `app\api\feed\route.ts` — function GET: (request) => void
- `app\api\feed\[slug]\route.ts` — function GET: (_request, {...}) => void
- `app\api\newsletter\unsubscribe\route.ts` — function GET: (request) => void
- `app\api\profile\upload\route.ts` — function POST: (request) => void
- `app\api\vehicles\upload\route.ts` — function POST: (request) => void
- `app\api\webhooks\asaas\route.ts` — function POST: (request) => void
- `app\components\storefront\format.ts`
  - function formatBrl: (value) => string
  - function normalizeSearch: (value) => string
  - function formatMileage: (value, unit) => string
  - function formatStorefrontLocation: (city?, state?) => string
  - function cleanBrazilPhone: (phone) => string
  - function formatShortPhone: (phone) => string
  - _...2 more_
- `app\platform\(auth)\forgot-password\actions.ts` — function requestPasswordReset: (formData) => void
- `app\platform\(auth)\login\actions.ts` — function login: (formData) => void
- `app\platform\(auth)\onboarding\actions.ts`
  - function checkSlug: (slug) => Promise<
  - function getOnboardingState: () => void
  - function saveOnboardingStep: (step, data) => Promise<
  - function saveOptionalStep: (step, data) => Promise<
  - function completeOnboarding: (redirectTo) => Promise<void>
  - function resetOnboardingForNewStore: () => Promise<void>
  - _...2 more_
- `app\platform\(auth)\reset-password\actions.ts` — function resetPassword: (formData) => void
- `app\platform\(auth)\signup\actions.ts` — function signup: (formData) => Promise<SignupState>, type SignupState
- `app\platform\(dashboard)\actions.ts` — function signOut: () => void
- `app\platform\(dashboard)\analytics\actions.ts` — function getAnalyticsData: (days) => Promise<AnalyticsData>
- `app\platform\(dashboard)\credits\actions.ts`
  - function getCreditHistory: () => Promise<CreditLedgerEntry[]>
  - function getCreditUsageChart: () => Promise<DailyUsage[]>
  - function purchaseTopup: (packageId) => Promise<
  - type DailyUsage
- `app\platform\(dashboard)\finance\actions.ts` — function getBillingHistory: () => void
- `app\platform\(dashboard)\leads\actions.ts`
  - function getLeads: (filters?) => void
  - function getNewLeadCount: () => Promise<number>
  - function getTenantVehiclesForFilter: () => void
  - function updateLeadStatus: (leadId, status) => void
  - function updateLeadNotes: (leadId, notes) => void
  - function updateLeadAssignment: (leadId, assignedTo) => void
- `app\platform\(dashboard)\notification-actions.ts`
  - function fetchNotifications: () => void
  - function readNotification: (notificationId) => void
  - function readAllNotifications: () => void
- `app\platform\(dashboard)\settings\actions.ts` — function updateProfile: (data, string>
}) => Promise<, function updateTrackingTags: (data) => Promise<
- `app\platform\(dashboard)\settings\billing-actions.ts`
  - function activateSubscription: (data) => Promise<
  - function cancelSubscriptionAction: () => Promise<
  - function reactivateSubscription: (data) => Promise<
  - function changePlanAction: (data) => Promise<
  - function getSubscriptionInfo: () => void
  - function getSubscriptionStatus: () => Promise<string>
  - _...1 more_
- `app\platform\(dashboard)\settings\domains-actions.ts`
  - function getDomains: () => Promise<TenantDomain[]>
  - function getDomainEntitlement: () => Promise<'included' | 'addon' | 'locked'>
  - function addDomain: (domain) => Promise<
  - function removeDomain: (domainId) => Promise<
  - function verifyDomain: (domainId) => Promise<VerifyResult>
  - type VerifyResult
- `app\platform\(dashboard)\support\actions.ts` — function submitSupportTicket: (_prev, formData) => Promise<SupportActionState>, type SupportActionState
- `app\platform\(dashboard)\vehicles\actions-ai.ts`
  - function generateDescription: (vehicleId) => Promise<GenerateResult>
  - function generateDescriptionFromDraft: (data) => Promise<GenerateResult>
  - function getCreditBalance: () => Promise<CreditBalance>
  - function generatePostText: (vehicleId) => Promise<
  - function generateAiPostText: (vehicleId, platform) => Promise<AiPostResult>
  - function getSavedPostTexts: (vehicleId) => void
- `app\platform\(dashboard)\vehicles\actions-plate.ts` — function lookupPlate: (plate) => Promise<LookupPlateResult>, type LookupPlateResult
- `app\platform\(dashboard)\vehicles\actions.ts`
  - function createVehicle: (data) => void
  - function updateVehicle: (id, data) => void
  - function updateVehicleStatus: (id, status) => void
  - function deleteVehicle: (id) => void
  - function updateVehiclePhotos: (id, photos) => void
  - function getVehicles: () => void
  - _...2 more_
- `app\platform\(dashboard)\vehicles\[id]\qr\format-helpers.ts`
  - function formatBrl: (value) => string
  - function formatKm: (value) => string
  - function capitalize: (s?) => string
  - function buildShortLinkUrl: (shortCode) => string
- `app\platform\admin\newsletters\actions.ts`
  - function sendNewsletter: (input) => Promise<
  - function getNewsletterHistory: (opts?) => void
  - type AudienceFilter
- `app\platform\admin\tenants\actions.ts`
  - function listTenants: (opts) => Promise<
  - function getTenantDetails: (tenantId) => void
  - function updateTenantPlan: (tenantId, planTier) => void
  - function updateTenantStatus: (tenantId, subscriptionStatus) => void
  - function updateSubscriptionMetadata: (tenantId, data) => void
  - function toggleDemoStore: (tenantId, isDemo) => void
  - _...2 more_
- `app\s\[slug]\actions.ts`
  - function getTenantBySlug: (slug) => void
  - function getTenantStorefrontStatus: (slug) => Promise<
  - function getPublicVehicles: (tenantId) => void
  - function getPublicVehicleBySlug: (tenantId, vehicleSlug) => void
- `app\s\[slug]\lead-actions.ts` — function submitLead: (input) => void
- `app\s\[slug]\track-actions.ts` — function trackWhatsAppClick: (slug, vehicleId) => void, function trackPhoneClick: (slug, vehicleId) => void
- `app\v\[code]\route.ts` — function GET: (request, {...}) => void
- `lib\ai\pricing.ts` — function calculateCostUsd: (model, tokensInput, tokensOutput) => number | null, const AI_PRICING_LAST_UPDATED
- `lib\analytics\client-events.ts` — function emitClientFunnelEvent: (payload) => void
- `lib\analytics\funnel.ts` — function trackFunnelEvent: (event, context) => void
- `lib\analytics\track.ts` — function track: (params) => Promise<void>
- `lib\asaas\client.ts`
  - function createCustomer: (data) => void
  - function getCustomer: (customerId) => void
  - function createSubscription: (data) => void
  - function getSubscription: (subscriptionId) => void
  - function updateSubscription: (subscriptionId, data) => void
  - function cancelSubscription: (subscriptionId) => void
  - _...6 more_
- `lib\asaas\webhook.ts`
  - function verifyWebhookToken: (token) => boolean
  - function isEventProcessed: (eventId) => Promise<boolean>
  - function persistEvent: (payload, tenantId) => void
  - function markEventProcessed: (eventId) => void
  - function handlePaymentConfirmed: (payload) => void
  - function handlePaymentOverdue: (payload) => void
  - _...1 more_
- `lib\auth\get-tenant.ts` — function getTenant: () => void
- `lib\auth\password-validation.ts`
  - function validatePassword: (password) => PasswordValidationResult
  - type PasswordRuleKey
  - type PasswordRule
  - type PasswordValidationResult
  - const PASSWORD_MIN_LENGTH
  - const PASSWORD_RULES: readonly PasswordRule[]
- `lib\auth\require-admin.ts` — function requireAdmin: () => void
- `lib\cache-brand-logo.ts` — function cacheBrandLogo: (remoteUrl) => Promise<string>
- `lib\cnpj\index.ts`
  - function normalizeCnpj: (input) => string
  - function formatCnpjMask: (input) => string
  - function isValidCnpj: (input) => boolean
  - function hasValidCnpjShape: (input) => boolean
  - function isAlphanumericCnpj: (input) => boolean
- `lib\credits\balance.ts` — function getBalance: (tenantId) => Promise<CreditBalance>
- `lib\credits\client.ts` — function refreshCreditBadge: () => void, const CREDIT_UPDATE_EVENT
- `lib\credits\debit.ts` — function debitCredits: (tenantId, operationType, cost, description) => Promise<DebitResult>
- `lib\credits\renewal.ts` — function renewMonthlyCredits: (tenantId, planTier) => Promise<
- `lib\entitlements\plans.ts`
  - function getEntitlements: (planTier) => PlanEntitlements
  - type CrmMode
  - type PostTemplateMode
  - type MetricsMode
  - type PlateSearchCycle
  - type PlanEntitlements
  - _...1 more_
- `lib\entitlements\plate-search.ts`
  - function getPlateSearchBalance: (tenant, 'plateSearchesUsed' | 'plateSearchesLimit'>) => PlateSearchBalance
  - function resetPlateSearchCycleIfNeeded: (tenant, 'id' | 'planTier' | 'plateSearchCycleStart'>) => Promise<void>
  - function assertCanSearchPlate: (tenant, | 'id'
    | 'planTier'
    | 'trialEndsAt'
    | 'subscriptionStatus'
    | 'cancelsAt'
    | 'plateSearchesUsed'
    | 'plateSearchesLimit'
    | 'plateSearchCycleStart'
  >) => Promise<void>
  - function consumePlateSearch: (tenantId) => Promise<void>
  - type PlateSearchBalance
- `lib\entitlements\pricing.ts`
  - function getPlanPrice: (planTier, 'test_drive'>, cycle) => number
  - const PLAN_LABELS: Record<PlanTier, string>
  - const UPSELL_PRICES
- `lib\entitlements\storefront.ts`
  - function getStorefrontStatus: (tenant) => StorefrontStatus
  - function isStorefrontAvailable: (tenant) => boolean
  - type StorefrontStatus
- `lib\entitlements\trial.ts`
  - function isTrialActive: (tenant, 'planTier' | 'trialEndsAt'>) => boolean
  - function isTrialExpired: (tenant, 'planTier' | 'trialEndsAt'>) => boolean
  - function isInGracePeriod: (tenant, 'planTier' | 'trialEndsAt' | 'trialGracePeriodEndsAt'>) => boolean
  - function isDataRetentionExpired: (tenant, 'dataRetentionDeadline'>) => boolean
  - function isReadOnly: (tenant, 'planTier' | 'trialEndsAt' | 'subscriptionStatus' | 'cancelsAt'>) => boolean
  - function assertNotReadOnly: (tenant, 'planTier' | 'trialEndsAt' | 'subscriptionStatus' | 'cancelsAt'>) => void
  - _...1 more_
- `lib\feed\vehicle-feed.ts` — function buildVehicleFeedResponse: (slug) => Promise<NextResponse>
- `lib\help\articles.ts`
  - function getAllArticles: () => ArticleMeta[]
  - function getArticlesByCategory: (category) => ArticleMeta[]
  - function getArticle: (category, slug) => Article | null
  - function getSearchIndex: () => Pick<
  - type ArticleMeta
  - type Article
- `lib\help\categories.ts`
  - function getCategoryBySlug: (slug) => HelpCategory | undefined
  - type HelpCategory
  - const HELP_CATEGORIES: HelpCategory[]
- `lib\hooks\use-browser-notifications.ts` — function useBrowserNotifications: () => void
- `lib\images\optimize.ts` — function optimizeImage: (buffer) => Promise<
- `lib\images\sanitize-logo-svg.ts` — function sanitizeLogoSvg: (buffer) => Promise<
- `lib\images\upload-policy.ts`
  - function parseUploadKind: (value) => UploadKind
  - function getAllowedUploadTypes: (kind) => readonly string[]
  - function isSvgLogoUpload: (kind, contentType) => boolean
  - function matchesUploadSignature: (kind, contentType, buffer) => boolean
  - type UploadKind
- `lib\legal\articles.ts`
  - function getAllLegalArticles: () => LegalArticleMeta[]
  - function getLegalArticle: (slug) => LegalArticle | null
  - type LegalArticleMeta
  - type LegalArticle
- `lib\newsletter\unsubscribe-token.ts`
  - function generateUnsubscribeToken: (tenantId) => string
  - function verifyUnsubscribeToken: (token) => void
  - function buildUnsubscribeUrl: (tenantId) => string
- `lib\notifications\index.ts`
  - function createNotification: (input) => void
  - function getNotifications: (tenantId, limit) => void
  - function getUnreadCount: (tenantId) => Promise<number>
  - function markAsRead: (notificationId, tenantId) => void
  - function markAllAsRead: (tenantId) => void
- `lib\plans\enforcement.ts`
  - function getActiveVehicleCount: (tenantId) => Promise<number>
  - function getVehicleCapacity: (tenantId, planTier) => Promise<VehicleCapacity>
  - function assertCanAddVehicle: (tenantId, tenant, 'planTier' | 'trialEndsAt' | 'subscriptionStatus' | 'cancelsAt'>) => Promise<void>
  - type VehicleCapacity
- `lib\prompts\build-description-prompt.ts` — function buildDescriptionPrompt: (vehicle, opts) => void
- `lib\prompts\build-post-prompt.ts`
  - function buildPostPrompt: (input) => BuildPostPromptResult
  - type BuildPostPromptInput
  - type BuildPostPromptResult
  - const POST_PROMPT_VERSION
  - const POST_ANGLES
- `lib\r2\delete.ts` — function deleteFromR2: (key) => Promise<void>, function extractR2Key: (url) => string | null
- `lib\r2\upload.ts` — function uploadToR2: (key, body, contentType) => Promise<string>
- `lib\resend\send-lead-notification.ts` — function sendLeadNotification: (input) => Promise<
- `lib\resend\send-newsletter.ts` — function sendNewsletterEmail: (input) => Promise<, type NewsletterRecipient
- `lib\resend\send-payment-confirmed.ts` — function sendPaymentConfirmedEmail: (input) => Promise<
- `lib\resend\send-plan-changed.ts` — function sendPlanChangedEmail: (input) => Promise<
- `lib\resend\send-reset-password.ts` — function sendResetPasswordEmail: (input) => Promise<
- `lib\resend\send-support-ticket.ts` — function sendSupportTicket: (input) => Promise<
- `lib\resend\send-trial-expiring.ts` — function sendTrialExpiringEmail: (input) => Promise<
- `lib\resend\send-verification-email.ts` — function sendVerificationEmail: (input) => Promise<
- `lib\resend\send-welcome.ts` — function sendWelcomeEmail: (input) => Promise<
- `lib\security\audit.ts` — function logSecurityEvent: (event, details, request?) => void, function logOperationalEvent: (event, details) => void
- `lib\security\bearer-token.ts` — function isValidBearerToken: (authorizationHeader, expectedToken) => boolean
- `lib\security\domain.ts`
  - function normalizeDomain: (value) => string
  - function isValidDomain: (value) => boolean
  - function isSafeCustomDomain: (value) => boolean
- `lib\security\internal-token.ts` — function isValidInternalToken: (expectedToken, candidateToken) => boolean
- `lib\security\mask-license-plate.ts` — function maskLicensePlate: (plate) => string
- `lib\security\public-abuse.ts`
  - function getPublicClientContext: () => Promise<PublicClientContext>
  - function enforcePublicActionRateLimit: (action, tenantId, context) => Promise<RateLimitResult>
  - function isLikelyAutomatedLeadSubmission: ({...}, startedAt, }) => boolean
- `lib\security\safe-json.ts` — function serializeJsonForHtmlScript: (value) => string
- `lib\storefront\theme.ts` — function getStorefrontTheme: (primaryColor) => void, function buildStorefrontThemeStyle: (primaryColor) => Record<string, string>
- `lib\templates\post-template.ts` — function renderPostTemplate: (vehicle, template?, shortLinkBase?) => string
- `lib\tenant\feed-host.ts` — function resolveFeedSlugFromHost: (host) => Promise<string | null>
- `lib\tenant\public-url.ts` — function getTenantCustomDomain: (tenantId) => Promise<string | null>, function getStorefrontUrl: (tenant, pathname?) => Promise<string>
- `lib\tenant\url-builder.ts` — function buildTenantHostname: (slug, rootDomain) => string, function buildStorefrontUrl: (opts) => string
- `lib\transform\plate-to-vehicle.ts` — function plateResponseToVehicle: (data) => PlateTransformResult, type PlateTransformResult
- `lib\utils\cn.ts` — function cn: (...inputs) => void
- `lib\utils\vehicle.ts`
  - function generateShortCode: () => string
  - function generateSlug: (brand, model, yearModel) => string
  - function generateTitle: (brand, model, version, yearModel) => string
- `lib\vercel\domains.ts`
  - function addDomainToVercel: (domain) => Promise<VercelDomainInfo>
  - function removeDomainFromVercel: (domain) => Promise<void>
  - function getDomainConfig: (domain) => Promise<VercelDomainConfig>
  - function verifyDomainOnVercel: (domain) => Promise<VercelDomainInfo>
  - function getDomainFromVercel: (domain) => Promise<VercelDomainInfo | null>
  - type VercelDomainConfig
  - _...2 more_
- `lib\viacep.ts` — function fetchAddressByCep: (cep) => Promise<ViaCepResponse | null>, interface ViaCepResponse
- `middleware.ts` — function middleware: (request) => void, const config
- `tests\e2e\helpers\auth.ts` — function verifyUserEmail: (email) => void, function findUserByEmail: (email) => void
- `tests\e2e\helpers\db.ts` — function resetDatabase: () => void
- `themes\default\actions.ts`
  - function getTenantBySlug: (slug) => void
  - function getTenantStorefrontStatus: (slug) => Promise<
  - function getPublicVehicles: (tenantId) => void
  - function getPublicVehicleBySlug: (tenantId, vehicleSlug) => void
- `themes\default\lead-actions.ts` — function submitLead: (input) => void
- `themes\default\track-actions.ts` — function trackWhatsAppClick: (slug, vehicleId) => void, function trackPhoneClick: (slug, vehicleId) => void

---

# Config

## Environment Variables

- `ADMIN_EMAIL` **required** — .env.example
- `ADMIN_NAME` **required** — .env.example
- `ADMIN_PASSWORD` **required** — .env.example
- `API_PLACAS_ENDPOINT` **required** — .env.example
- `API_PLACAS_KEY` **required** — .env.example
- `API_PLACAS_LOGO_HOSTS` **required** — .env.example
- `API_PLACAS_USE_MOCK` (has default) — .env.example
- `ASAAS_API_KEY` **required** — .env.example
- `ASAAS_SANDBOX` (has default) — .env.example
- `ASAAS_WEBHOOK_TOKEN` **required** — .env.example
- `BETTER_AUTH_SECRET` **required** — .env.example
- `BETTER_AUTH_URL` (has default) — .env.example
- `BILLING_EMAIL` (has default) — .env.example
- `CI` **required** — playwright.config.ts
- `CONTACT_EMAIL` (has default) — .env.example
- `CRON_SECRET` **required** — .env.example
- `DATABASE_URL` (has default) — .env.example
- `EMAIL_BRAND_LOGO_KEY` (has default) — .env
- `EMAIL_PREVIEW_DIR` **required** — .env.example
- `INTERNAL_DOMAIN_RESOLVE_TOKEN` **required** — .env.example
- `NEWSLETTER_UNSUBSCRIBE_SECRET` **required** — .env.example
- `NEXT_PUBLIC_APP_DOMAIN` (has default) — .env.example
- `NEXT_PUBLIC_APP_URL` (has default) — .env.example
- `NEXT_PUBLIC_GA4_MEASUREMENT_ID` **required** — .env.example
- `NEXT_PUBLIC_GTM_ID` **required** — .env.example
- `NEXT_PUBLIC_META_PIXEL_ID` **required** — .env.example
- `NEXT_PUBLIC_ROOT_DOMAIN` (has default) — .env.example
- `NEXT_PUBLIC_SHORT_DOMAIN` **required** — .env.example
- `NODE_ENV` **required** — lib\env.ts
- `OPENAI_API_KEY` **required** — .env.example
- `PLAYWRIGHT_BASE_URL` **required** — .env.example
- `PLAYWRIGHT_SKIP_WEBSERVER` **required** — .env.example
- `PRIVACY_EMAIL` (has default) — .env.example
- `R2_ACCESS_KEY_ID` **required** — .env.example
- `R2_ACCOUNT_ID` **required** — .env.example
- `R2_BUCKET_NAME` **required** — .env.example
- `R2_PUBLIC_URL` **required** — .env.example
- `R2_SECRET_ACCESS_KEY` **required** — .env.example
- `RESEND_API_KEY` **required** — .env.example
- `RESEND_BILLING_FROM_EMAIL` (has default) — .env.example
- `RESEND_FROM_EMAIL` (has default) — .env.example
- `RESEND_NEWSLETTER_FROM_EMAIL` (has default) — .env.example
- `SECURITY_EMAIL` (has default) — .env.example
- `SUPPORT_EMAIL` (has default) — .env.example
- `VERCEL_API_TOKEN` **required** — .env.example
- `VERCEL_PROJECT_ID` **required** — .env.example
- `VERCEL_TEAM_ID` **required** — .env.example

## Config Files

- `.env.example`
- `drizzle.config.ts`
- `next.config.ts`
- `tsconfig.json`

## Key Dependencies

- better-auth: ^1.5.6
- drizzle-orm: ^0.45.2
- next: ^16.2.3
- openai: ^6.33.0
- react: ^19.2.5
- resend: ^6.10.0
- zod: ^4.3.6

---

# Middleware

## auth
- ai-generated-texts — `db\schema\ai-generated-texts.ts`
- auth-schema — `db\schema\auth-schema.ts`
- auth-client — `lib\auth-client.ts`
- auth — `lib\auth.ts`
- middleware — `middleware.ts`
- auth — `tests\e2e\helpers\auth.ts`

---

# Dependency Graph

## Most Imported Files (change these carefully)

- `db\schema\tenants.ts` — imported by **11** files
- `lib\resend\client.ts` — imported by **9** files
- `lib\resend\templates\components.tsx` — imported by **8** files
- `app\platform\(dashboard)\vehicles\actions.ts` — imported by **7** files
- `app\platform\(auth)\onboarding\actions.ts` — imported by **6** files
- `app\platform\(dashboard)\vehicles\[id]\qr\types.ts` — imported by **6** files
- `db\schema\enums.ts` — imported by **6** files
- `app\platform\(dashboard)\vehicles\actions-ai.ts` — imported by **5** files
- `app\platform\(dashboard)\leads\actions.ts` — imported by **5** files
- `db\schema\vehicles.ts` — imported by **5** files
- `app\components\storefront\types.ts` — imported by **4** files
- `app\platform\(dashboard)\vehicles\[id]\qr\format-helpers.ts` — imported by **4** files
- `db\schema\auth-schema.ts` — imported by **4** files
- `app\(marketing)\ajuda\help-header.tsx` — imported by **3** files
- `app\(marketing)\ajuda\help-docs-nav.tsx` — imported by **3** files
- `app\components\button.tsx` — imported by **3** files
- `app\platform\(dashboard)\analytics\actions.ts` — imported by **3** files
- `app\platform\(dashboard)\credits\actions.ts` — imported by **3** files
- `app\platform\(dashboard)\settings\domains-actions.ts` — imported by **3** files
- `app\platform\(dashboard)\vehicles\[id]\qr\qr-svg.tsx` — imported by **3** files

## Import Map (who imports what)

- `db\schema\tenants.ts` ← `db\schema\ai-generated-texts.ts`, `db\schema\analytics-events.ts`, `db\schema\billing-events.ts`, `db\schema\credit-ledger.ts`, `db\schema\index.ts` +6 more
- `lib\resend\client.ts` ← `lib\resend\send-lead-notification.ts`, `lib\resend\send-payment-confirmed.ts`, `lib\resend\send-plan-changed.ts`, `lib\resend\send-reset-password.ts`, `lib\resend\send-support-ticket.ts` +4 more
- `lib\resend\templates\components.tsx` ← `lib\resend\templates\new-lead.tsx`, `lib\resend\templates\newsletter.tsx`, `lib\resend\templates\payment-confirmed.tsx`, `lib\resend\templates\plan-changed.tsx`, `lib\resend\templates\reset-password.tsx` +3 more
- `app\platform\(dashboard)\vehicles\actions.ts` ← `app\platform\(dashboard)\vehicles\new\steps\StepReview.tsx`, `app\platform\(dashboard)\vehicles\page.tsx`, `app\platform\(dashboard)\vehicles\[id]\detail-client.tsx`, `app\platform\(dashboard)\vehicles\[id]\edit\page.tsx`, `app\platform\(dashboard)\vehicles\[id]\page.tsx` +2 more
- `app\platform\(auth)\onboarding\actions.ts` ← `app\platform\(auth)\onboarding\steps\step-branding.tsx`, `app\platform\(auth)\onboarding\steps\step-communication.tsx`, `app\platform\(auth)\onboarding\steps\step-communication.tsx`, `app\platform\(auth)\onboarding\steps\step-context.tsx`, `app\platform\(auth)\onboarding\steps\step-profile.tsx` +1 more
- `app\platform\(dashboard)\vehicles\[id]\qr\types.ts` ← `app\platform\(dashboard)\vehicles\[id]\qr\pdf-viewer.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\qr-print-client.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\templates\classico.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\templates\etiqueta.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\templates\index.ts` +1 more
- `db\schema\enums.ts` ← `db\schema\ai-generated-texts.ts`, `db\schema\analytics-events.ts`, `db\schema\credit-ledger.ts`, `db\schema\index.ts`, `db\schema\leads.ts` +1 more
- `app\platform\(dashboard)\vehicles\actions-ai.ts` ← `app\components\credit-badge.tsx`, `app\platform\(dashboard)\credits\page.tsx`, `app\platform\(dashboard)\vehicles\new\steps\StepOptions.tsx`, `app\platform\(dashboard)\vehicles\[id]\ai-actions-client.tsx`, `app\platform\(dashboard)\vehicles\[id]\page.tsx`
- `app\platform\(dashboard)\leads\actions.ts` ← `app\components\lead-badge.tsx`, `app\platform\(dashboard)\leads\lead-detail-modal.tsx`, `app\platform\(dashboard)\leads\lead-kanban.tsx`, `app\platform\(dashboard)\leads\lead-row.tsx`, `app\platform\(dashboard)\leads\page.tsx`
- `db\schema\vehicles.ts` ← `db\schema\ai-generated-texts.ts`, `db\schema\analytics-events.ts`, `db\schema\index.ts`, `db\schema\leads.ts`, `types\vehicles.ts`

---

# Test Coverage

> **18%** of routes and models are covered by tests
> 1 test files found

## Covered Models

- user
- session
- verification

---

_Generated by [codesight](https://github.com/Houseofmvps/codesight) — see your codebase clearly_