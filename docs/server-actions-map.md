# Server Actions Map

This file lists the main server-action modules and the shared helpers they depend on.

## Shared Helpers You Will See Everywhere

### `lib/auth/get-tenant.ts`

- `getTenant()` loads the current Better Auth session and resolves the tenant for the authenticated owner.
- Most tenant-scoped actions call this first.

### `lib/auth/require-admin.ts`

- `requireAdmin()` enforces that the current session belongs to an admin user.
- Admin pages and admin actions use this guard.

### `app/platform/(dashboard)/actions.ts`

- `signOut()` signs the user out through Better Auth, revalidates, and redirects to login.

## Auth and Onboarding

### `app/platform/(auth)/onboarding/actions.ts`

- `checkSlug(slug)` checks whether a tenant slug can be used.
- `getOnboardingState()` creates or resumes the onboarding state row.
- `saveOnboardingStep(step, data)` validates required onboarding steps and creates the tenant at step 3.
- `saveOptionalStep(step, data)` persists optional branding and context fields.
- `completeOnboarding()` marks onboarding complete and sends the welcome email.
- `resetOnboardingForNewStore()` resets the state for creating another store.
- `skipToStep(step)` is an internal convenience helper for navigation and recovery.

### `app/platform/(auth)/login/actions.ts`

- `login(formData)` handles email/password login.

### `app/platform/(auth)/signup/actions.ts`

- `signup(formData)` handles account creation.

### `app/platform/(auth)/forgot-password/actions.ts`

- `requestPasswordReset(formData)` starts the reset-password flow.

### `app/platform/(auth)/reset-password/actions.ts`

- `resetPassword(formData)` completes the password reset.

## Vehicles

### `app/platform/(dashboard)/vehicles/actions.ts`

- `createVehicle(data)` validates input, enforces plan limits, creates the vehicle, and redirects to the detail page.
- `updateVehicle(id, data)` updates a tenant-owned vehicle and regenerates title fields when needed.
- `updateVehicleStatus(id, status)` changes public/private status and re-checks plan limits when reactivating inventory.
- `deleteVehicle(id)` deletes the vehicle and schedules R2 photo cleanup.
- `updateVehiclePhotos(id, photos)` replaces the stored photo list.
- `getVehicles()` returns the tenant vehicle list.
- `getVehicle(id)` returns a single tenant-owned vehicle.
- `getVehicleWithTenant(id)` returns a vehicle plus tenant data.

### `app/platform/(dashboard)/vehicles/actions-plate.ts`

- `lookupPlate(plate)` checks quota, calls the plate API or mock data, transforms the response, logs the audit result, and consumes one search.

### `app/platform/(dashboard)/vehicles/actions-ai.ts`

- `generateDescription(vehicleId)` generates and saves an AI description for an existing vehicle.
- `generateDescriptionFromDraft(data)` generates a description from wizard draft data without saving a vehicle.
- `getCreditBalance()` reads the tenant credit balance.
- `generatePostText(vehicleId)` renders a non-LLM post from a stored template.
- `generateAiPostText(vehicleId, platform)` creates paid AI post copy and stores the generated result.
- `getSavedPostTexts(vehicleId)` returns recent saved AI post outputs.

Related helpers:

- `lib/utils/vehicle.ts`
- `lib/prompts/build-description-prompt.ts`
- `lib/templates/post-template.ts`
- `lib/credits/debit.ts`
- `lib/credits/balance.ts`

## Leads, Analytics, and Finance

### `app/platform/(dashboard)/leads/actions.ts`

- `getLeads(filters)` returns tenant leads with filters.
- `getNewLeadCount()` returns the unread/new count.
- `getTenantVehiclesForFilter()` returns vehicle IDs and titles for filter UIs.
- `updateLeadStatus(leadId, status)` updates lead workflow state.
- `updateLeadNotes(leadId, notes)` stores internal notes.
- `updateLeadAssignment(leadId, assignedTo)` stores assignment metadata.

### `app/platform/(dashboard)/analytics/actions.ts`

- `getAnalyticsData(days)` aggregates counts, top vehicles, top referrers, UTM data, and device breakdown for the tenant.

### `app/platform/(dashboard)/finance/actions.ts`

- `getBillingHistory()` returns recent billing events for the tenant.

### `app/platform/(dashboard)/credits/actions.ts`

- `getCreditHistory()` returns recent credit-ledger entries.
- `getCreditUsageChart()` aggregates 30-day debit usage by day and operation type.
- `purchaseTopup(packageId)` creates a one-off top-up charge in Asaas.

## Settings, Billing, and Domains

### `app/platform/(dashboard)/settings/actions.ts`

- `updateProfile(data)` updates storefront branding and profile fields on the tenant.
- `updateTrackingTags(data)` merges GTM, GA, and Meta Pixel IDs into tenant config.

### `app/platform/(dashboard)/settings/domains-actions.ts`

- `getDomains()` lists domains for the current tenant.
- `getDomainEntitlement()` returns whether custom domains are included, add-on, or locked for the current plan.
- `addDomain(domain)` validates, creates the Vercel domain, and stores the local record.
- `removeDomain(domainId)` removes both local and Vercel state when possible.
- `verifyDomain(domainId)` checks DNS state and activates the domain when verification succeeds.

### `app/platform/(dashboard)/settings/billing-actions.ts`

- `activateSubscription(data)` creates customer and subscription records in Asaas and moves the tenant into a pending paid plan.
- `cancelSubscriptionAction()` cancels future charges but leaves the plan active until the current cycle ends.
- `reactivateSubscription(data)` recreates a subscription after cancellation.
- `changePlanAction(data)` handles immediate upgrades and scheduled downgrades.
- `getPaymentLink()` returns the latest payment URL for pending subscriptions.

## Public Storefront Actions

### `app/s/[slug]/actions.ts`

- `getTenantBySlug(slug)` loads the tenant behind the storefront.
- `getPublicVehicles(tenantId)` returns public inventory.
- `getPublicVehicleBySlug(tenantId, vehicleSlug)` returns one public vehicle.

### `app/s/[slug]/lead-actions.ts`

- `submitLead(input)` validates the form, applies abuse protection, stores the lead, tracks analytics, creates in-app notifications, and sends email notifications.

### `app/s/[slug]/track-actions.ts`

- `trackWhatsAppClick(slug, vehicleId)` rate-limits and records WhatsApp CTA clicks.
- `trackPhoneClick(slug, vehicleId)` rate-limits and records phone CTA clicks.

Related helpers:

- `lib/security/public-abuse.ts`
- `lib/analytics/track.ts`
- `lib/notifications/index.ts`

## Admin Actions

### `app/platform/admin/tenants/actions.ts`

- `listTenants(opts)` returns paginated admin tenant search results.
- `getTenantDetails(tenantId)` loads tenant, owner, vehicle, lead, and credit context.
- `updateTenantPlan(tenantId, planTier)` changes plan tier and plan entitlements.
- `updateTenantStatus(tenantId, subscriptionStatus)` updates the subscription state.
- `updateSubscriptionMetadata(tenantId, data)` stores admin billing metadata.
- `toggleDemoStore(tenantId, isDemo)` enables or disables demo-store behavior.
- `adjustCredits(tenantId, amount, description)` applies a manual credit-ledger adjustment.

### `app/platform/admin/newsletters/actions.ts`

- `sendNewsletter(input)` resolves recipients, sends email, and persists history.
- `getNewsletterHistory(opts)` returns paginated send history.

## When Adding a New Action

Keep new server actions close to the route that owns the UI unless the same business operation is clearly shared across multiple surfaces. The current codebase mostly groups actions by page or feature folder, with shared business logic extracted into `lib/`.
