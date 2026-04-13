# UI

> **Navigation aid.** Component inventory and prop signatures extracted via AST. Read the source files before adding props or modifying component logic.

**116 components** (react)

## Client Components

- **HelpSearch** — props: articles — `app\(marketing)\ajuda\help-search.tsx`
- **CompleteProfileBanner** — `app\components\complete-profile-banner.tsx`
- **CreditBadge** — `app\components\credit-badge.tsx`
- **DashBoardHeader** — `app\components\DashboardHeader.tsx`
- **FirstVehicleBanner** — `app\components\first-vehicle-banner.tsx`
- **LeadBadge** — `app\components\lead-badge.tsx`
- **Modal** — props: open, onClose, title, size — `app\components\modal.tsx`
- **NotificationDropdown** — `app\components\notification-dropdown.tsx`
- **UpgradeBanner** — `app\components\upgrade-banner.tsx`
- **ForgotPasswordPage** — `app\platform\(auth)\forgot-password\page.tsx`
- **LoginPage** — `app\platform\(auth)\login\page.tsx`
- **OnboardingPage** — `app\platform\(auth)\onboarding\page.tsx`
- **StepActivation** — props: onRegisterVehicle, onSkip — `app\platform\(auth)\onboarding\steps\step-activation.tsx`
- **StepBranding** — props: data, onNext, onSkip — `app\platform\(auth)\onboarding\steps\step-branding.tsx`
- **StepCommunication** — props: data, onNext — `app\platform\(auth)\onboarding\steps\step-communication.tsx`
- **StepContext** — props: data, onNext, onSkip — `app\platform\(auth)\onboarding\steps\step-context.tsx`
- **StepProfile** — props: data, onNext — `app\platform\(auth)\onboarding\steps\step-profile.tsx`
- **StepStore** — props: data, onNext — `app\platform\(auth)\onboarding\steps\step-store.tsx`
- **ResetPasswordForm** — props: token — `app\platform\(auth)\reset-password\reset-password-form.tsx`
- **SignupPage** — `app\platform\(auth)\signup\page.tsx`
- **VerifyEmailPage** — `app\platform\(auth)\verify-email\page.tsx`
- **AnalyticsClient** — props: initialData, initialPeriod — `app\platform\(dashboard)\analytics\analytics-client.tsx`
- **CreditChart** — props: data — `app\platform\(dashboard)\credits\credit-chart.tsx`
- **TopupSection** — props: planTier — `app\platform\(dashboard)\credits\topup-section.tsx`
- **LeadDetailModal** — props: lead, open, onClose — `app\platform\(dashboard)\leads\lead-detail-modal.tsx`
- **LeadFilters** — props: vehicles — `app\platform\(dashboard)\leads\lead-filters.tsx`
- **LeadRow** — props: lead — `app\platform\(dashboard)\leads\lead-row.tsx`
- **TwoFactorSection** — `app\platform\(dashboard)\settings\2fa-section.tsx`
- **BillingSection** — props: tenant, paymentLink — `app\platform\(dashboard)\settings\billing-section.tsx`
- **DomainsSection** — props: initialDomains — `app\platform\(dashboard)\settings\domains-section.tsx`
- **ProfileSection** — props: tenant — `app\platform\(dashboard)\settings\profile-section.tsx`
- **SettingsTabs** — props: active — `app\platform\(dashboard)\settings\settings-tabs.tsx`
- **TrackingTagsSection** — props: config — `app\platform\(dashboard)\settings\tracking-tags-section.tsx`
- **VehicleWizard** — props: mode, externalData, vehicleId — `app\platform\(dashboard)\vehicles\new\wizard.tsx`
- **VehicleListClient** — props: vehicles, tenantSlug, customDomain — `app\platform\(dashboard)\vehicles\vehicle-list-client.tsx`
- **AiActionsClient** — props: vehicleId, currentDescription, savedTexts — `app\platform\(dashboard)\vehicles\[id]\ai-actions-client.tsx`
- **VehicleDetailClient** — props: vehicleId, currentStatus — `app\platform\(dashboard)\vehicles\[id]\detail-client.tsx`
- **PhotoManager** — props: vehicleId, initialPhotos — `app\platform\(dashboard)\vehicles\[id]\photo-manager.tsx`
- **PdfViewer** — props: vehicle, qrUrl, templateName — `app\platform\(dashboard)\vehicles\[id]\qr\pdf-viewer.tsx`
- **QrPrintClient** — props: vehicle — `app\platform\(dashboard)\vehicles\[id]\qr\qr-print-client.tsx`
- **AdminSidebar** — `app\platform\admin\admin-sidebar.tsx`
- **NewsletterForm** — `app\platform\admin\newsletters\newsletter-form.tsx`
- **TenantFilters** — props: search, plan, status — `app\platform\admin\tenants\tenant-filters.tsx`
- **TenantActions** — props: tenantId, currentPlan, currentStatus, isDemo, subscriptionMeta — `app\platform\admin\tenants\[id]\tenant-actions.tsx`
- **ProfileClient** — props: user, stores — `app\platform\profile\profile-client.tsx`
- **LeadForm** — props: slug, vehicleId — `app\s\[slug]\lead-form.tsx`
- **PhoneCta** — props: phone, slug, vehicleId — `app\s\[slug]\phone-cta.tsx`
- **PhotoGallery** — props: photos, alt — `app\s\[slug]\veiculo\[vehicleSlug]\photo-gallery.tsx`
- **WhatsAppCta** — props: phone, vehicleTitle, slug, vehicleId — `app\s\[slug]\whatsapp-cta.tsx`
- **TenantProvider** — props: value — `lib\contexts\tenant-context.tsx`

## Components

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
- **Callout** — props: type — `app\components\mdx\callout.tsx`
- **RelatedArticles** — props: slugs — `app\components\mdx\related-articles.tsx`
- **Steps** — `app\components\mdx\steps.tsx`
- **Video** — props: url — `app\components\mdx\video.tsx`
- **ResetPasswordPage** — props: searchParams — `app\platform\(auth)\reset-password\page.tsx`
- **AnalyticsPage** — `app\platform\(dashboard)\analytics\page.tsx`
- **CreditsPage** — `app\platform\(dashboard)\credits\page.tsx`
- **FinancePage** — `app\platform\(dashboard)\finance\page.tsx`
- **DashboardLayout** — `app\platform\(dashboard)\layout.tsx`
- **LeadsPage** — props: searchParams — `app\platform\(dashboard)\leads\page.tsx`
- **DashboardPage** — `app\platform\(dashboard)\page.tsx`
- **SettingsPage** — props: searchParams — `app\platform\(dashboard)\settings\page.tsx`
- **LicensePlate** — props: value, onChange — `app\platform\(dashboard)\vehicles\new\licensePlate.tsx`
- **NewVehiclePage** — `app\platform\(dashboard)\vehicles\new\page.tsx`
- **StepOptions** — props: onUpdate, onNext, onBack, initialData, allData — `app\platform\(dashboard)\vehicles\new\steps\StepOptions.tsx`
- **StepPhotos** — props: onUpdate, onNext, onBack, initialData — `app\platform\(dashboard)\vehicles\new\steps\StepPhotos.tsx`
- **StepPlate** — props: onUpdate, onNext, initialData — `app\platform\(dashboard)\vehicles\new\steps\StepPlate.tsx`
- **StepPricing** — props: onUpdate, onNext, onBack, initialData — `app\platform\(dashboard)\vehicles\new\steps\StepPricing.tsx`
- **StepReview** — props: onBack, goToStep, initialData, mode, vehicleId — `app\platform\(dashboard)\vehicles\new\steps\StepReview.tsx`
- **VehicleConfirmationCard** — props: data, loading, isImported — `app\platform\(dashboard)\vehicles\new\vehicleConfirmationCard.tsx`
- **VehicleConfirmationCardLoading** — `app\platform\(dashboard)\vehicles\new\vehicleConfirmationCardLoading.tsx`
- **VehiclesPage** — `app\platform\(dashboard)\vehicles\page.tsx`
- **VehicleCard** — props: vehicle, tenantSlug, customDomain — `app\platform\(dashboard)\vehicles\vehicle-card.tsx`
- **EditVehiclePage** — props: params — `app\platform\(dashboard)\vehicles\[id]\edit\page.tsx`
- **VehicleDetailPage** — props: params — `app\platform\(dashboard)\vehicles\[id]\page.tsx`
- **QrPrintPage** — props: params — `app\platform\(dashboard)\vehicles\[id]\qr\page.tsx`
- **QrSvg** — props: value, size — `app\platform\(dashboard)\vehicles\[id]\qr\qr-svg.tsx`
- **Classico** — props: vehicle, qrUrl — `app\platform\(dashboard)\vehicles\[id]\qr\templates\classico.tsx`
- **Etiqueta** — props: vehicle, qrUrl — `app\platform\(dashboard)\vehicles\[id]\qr\templates\etiqueta.tsx`
- **Vitrine** — props: vehicle, qrUrl — `app\platform\(dashboard)\vehicles\[id]\qr\templates\vitrine.tsx`
- **AdminLayout** — `app\platform\admin\layout.tsx`
- **NewsletterHistoryPage** — `app\platform\admin\newsletters\history\page.tsx`
- **NewslettersPage** — `app\platform\admin\newsletters\page.tsx`
- **AdminOverviewPage** — `app\platform\admin\page.tsx`
- **TenantsPage** — props: searchParams — `app\platform\admin\tenants\page.tsx`
- **TenantDetailPage** — props: params — `app\platform\admin\tenants\[id]\page.tsx`
- **RootLayout** — `app\platform\layout.tsx`
- **ProfilePage** — `app\platform\profile\page.tsx`
- **TenantLayout** — props: params — `app\s\[slug]\layout.tsx`
- **StorePage** — props: params — `app\s\[slug]\page.tsx`
- **TrackingScripts** — props: config — `app\s\[slug]\tracking-scripts.tsx`
- **VehicleDetailPage** — props: params — `app\s\[slug]\veiculo\[vehicleSlug]\page.tsx`
- **NewLeadEmail** — props: leadName, leadPhone, leadEmail, leadMessage, vehicleTitle, dashboardUrl — `lib\resend\templates\new-lead.tsx`
- **NewsletterEmail** — props: subject, body, unsubscribeUrl — `lib\resend\templates\newsletter.tsx`
- **ResetPasswordEmail** — props: resetUrl, expiresInMinutes — `lib\resend\templates\reset-password.tsx`
- **TrialExpiringEmail** — props: businessName, daysLeft, billingUrl — `lib\resend\templates\trial-expiring.tsx`
- **VerifyEmailTemplate** — props: verificationUrl — `lib\resend\templates\verify-email.tsx`
- **WelcomeEmail** — props: businessName, dashboardUrl, storefrontUrl — `lib\resend\templates\welcome.tsx`

---
_Back to [overview.md](./overview.md)_