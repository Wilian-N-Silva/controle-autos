# Maintenance Map

Use this file when the question is "where do I edit X?"

## Dashboard Shell

- Dashboard top header and page-title map: `app/components/DashboardHeader.tsx`
- Dashboard sidebar links and upgrade card: `app/components/sidebar.tsx`
- Dashboard shell, tenant loading, and `TenantProvider`: `app/platform/(dashboard)/layout.tsx`
- Dashboard home page widgets and summary cards: `app/platform/(dashboard)/page.tsx`
- User profile page for account-level info: `app/platform/profile/page.tsx`

## Auth and Onboarding

- Login page and action: `app/platform/(auth)/login/page.tsx`, `app/platform/(auth)/login/actions.ts`
- Signup page and action: `app/platform/(auth)/signup/page.tsx`, `app/platform/(auth)/signup/actions.ts`
- Forgot-password flow: `app/platform/(auth)/forgot-password/*`
- Reset-password flow: `app/platform/(auth)/reset-password/*`
- Verify-email page: `app/platform/(auth)/verify-email/page.tsx`
- Onboarding pages and step components: `app/platform/(auth)/onboarding/page.tsx`, `app/platform/(auth)/onboarding/steps/*`
- Onboarding server flow: `app/platform/(auth)/onboarding/actions.ts`

## Vehicles and AI

- Vehicle list page: `app/platform/(dashboard)/vehicles/page.tsx`
- Vehicle detail page: `app/platform/(dashboard)/vehicles/[id]/page.tsx`
- Vehicle edit page: `app/platform/(dashboard)/vehicles/[id]/edit/page.tsx`
- Vehicle creation wizard shell: `app/platform/(dashboard)/vehicles/new/wizard.tsx`
- Vehicle creation steps: `app/platform/(dashboard)/vehicles/new/steps/*`
- Vehicle CRUD and revalidation: `app/platform/(dashboard)/vehicles/actions.ts`
- Plate lookup and quota consumption: `app/platform/(dashboard)/vehicles/actions-plate.ts`
- AI description and post generation: `app/platform/(dashboard)/vehicles/actions-ai.ts`
- Vehicle input schema: `lib/schemas/vehicle-insert.ts`
- Vehicle title, slug, and short-code helpers: `lib/utils/vehicle.ts`
- Vehicle database shape: `db/schema/vehicles.ts`
- QR and short-link formatting: `app/platform/(dashboard)/vehicles/[id]/qr/format-helpers.ts`

## Leads, Analytics, and Public Tracking

- Leads dashboard page: `app/platform/(dashboard)/leads/page.tsx`
- Lead list and mutation actions: `app/platform/(dashboard)/leads/actions.ts`
- Analytics dashboard page: `app/platform/(dashboard)/analytics/page.tsx`
- Analytics aggregation action: `app/platform/(dashboard)/analytics/actions.ts`
- Public lead submission logic: `app/s/[slug]/lead-actions.ts`
- Public click tracking actions: `app/s/[slug]/track-actions.ts`
- Public abuse prevention and rate limiting: `lib/security/public-abuse.ts`
- Analytics event writer: `lib/analytics/track.ts`

## Settings, Billing, and Domains

- Settings page composition and tab switching: `app/platform/(dashboard)/settings/page.tsx`, `app/platform/(dashboard)/settings/settings-tabs.tsx`
- Store profile, branding, logo, favicon, and contact fields: `app/platform/(dashboard)/settings/profile-section.tsx`
- Tracking-tag settings: `app/platform/(dashboard)/settings/tracking-tags-section.tsx`
- Settings server actions for profile and tracking tags: `app/platform/(dashboard)/settings/actions.ts`
- Billing UI: `app/platform/(dashboard)/settings/billing-section.tsx`
- Billing actions and plan changes: `app/platform/(dashboard)/settings/billing-actions.ts`
- Custom-domain UI: `app/platform/(dashboard)/settings/domains-section.tsx`
- Custom-domain server actions: `app/platform/(dashboard)/settings/domains-actions.ts`
- Vercel domain API wrapper: `lib/vercel/domains.ts`
- Tenant public URL building: `lib/tenant/url-builder.ts`, `lib/tenant/public-url.ts`
- Tenant schema fields for plan, trial, billing, and branding: `db/schema/tenants.ts`
- Tenant custom-domain table: `db/schema/tenant-domains.ts`

## Storefront

- Storefront shell, tenant metadata, header, footer, and tracking scripts: `app/s/[slug]/layout.tsx`
- Storefront home page: `app/s/[slug]/page.tsx`
- Storefront vehicle detail page: `app/s/[slug]/veiculo/[vehicleSlug]/page.tsx`
- Storefront data loaders: `app/s/[slug]/actions.ts`
- Storefront lead form component: `app/s/[slug]/lead-form.tsx`
- Tracking scripts injection: `app/s/[slug]/tracking-scripts.tsx`

## Marketing and Help Center

- Marketing page composition: `app/(marketing)/page.tsx`
- Marketing header: `app/(marketing)/sections/header/header.tsx`
- Marketing hero: `app/(marketing)/sections/hero/hero.tsx`
- Marketing plans section: `app/(marketing)/sections/plans/plans.tsx`
- Help-center home page: `app/(marketing)/ajuda/page.tsx`
- Help-center category and article pages: `app/(marketing)/ajuda/[categoria]/*`
- Help-center content source: `content/help/*`
- Help-center article loader: `lib/help/articles.ts`
- Help-center category registry: `lib/help/categories.ts`

## Admin

- Admin shell and gate: `app/platform/admin/layout.tsx`
- Admin sidebar navigation: `app/platform/admin/admin-sidebar.tsx`
- Tenant list and tenant detail actions: `app/platform/admin/tenants/actions.ts`
- Newsletter send and history actions: `app/platform/admin/newsletters/actions.ts`

## Uploads and Assets

- Vehicle and storefront asset upload API: `app/api/vehicles/upload/route.ts`
- User profile image upload API: `app/api/profile/upload/route.ts`
- Upload-kind validation: `lib/images/upload-policy.ts`
- Image optimization: `lib/images/optimize.ts`
- SVG sanitization for logos: `lib/images/sanitize-logo-svg.ts`
- R2 client and upload helpers: `lib/r2/client.ts`, `lib/r2/upload.ts`, `lib/r2/delete.ts`
- Remote brand-logo caching: `lib/cache-brand-logo.ts`

## Routing and Security

- Hostname rewrites, CSP, and storefront cookies: `middleware.ts`
- Internal custom-domain resolver: `app/api/domains/resolve/route.ts`
- Domain normalization and validation: `lib/security/domain.ts`
- Constant-time internal token check: `lib/security/internal-token.ts`
- Security event logging: `lib/security/audit.ts`

## Notifications and Email

- Resend client: `lib/resend/client.ts`
- Welcome email: `lib/resend/send-welcome.ts`
- Lead notification email: `lib/resend/send-lead-notification.ts`
- Verification email: `lib/resend/send-verification-email.ts`
- Password reset email: `lib/resend/send-reset-password.ts`
- Newsletter email sender: `lib/resend/send-newsletter.ts`
- In-app notifications: `lib/notifications/index.ts`
