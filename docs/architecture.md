# Architecture

This document explains how the application is split across route groups, how host-based routing works, and where the major business boundaries live.

## System Overview

At a high level, the app has four major surfaces:

- marketing site
- authenticated tenant platform
- public tenant storefront
- admin area

The platform is multi-tenant. Tenant isolation is handled primarily by hostname routing and by always resolving the current tenant from the authenticated owner.

## Route Surfaces

### Marketing

- Route group: `app/(marketing)`
- Main entrypoint: `app/(marketing)/page.tsx`
- Help center pages: `app/(marketing)/ajuda/*`

The marketing root host is the default host with no subdomain.

### Authenticated Platform

- Layout shell: `app/platform/layout.tsx`
- Auth pages: `app/platform/(auth)/*`
- Dashboard pages: `app/platform/(dashboard)/*`
- Admin pages: `app/platform/admin/*`

Users do not browse these internal paths directly in normal use. Requests to `app.<root-domain>` are rewritten by `middleware.ts` to `/platform/...`.

### Public Storefront

- Layout shell: `app/s/[slug]/layout.tsx`
- Data loader: `app/s/[slug]/actions.ts`
- Lead form action: `app/s/[slug]/lead-actions.ts`
- Tracking actions: `app/s/[slug]/track-actions.ts`

Requests to `<tenant-slug>.<root-domain>` are rewritten by `middleware.ts` to `/s/[slug]`.

### Custom Domains

- Resolve route: `app/api/domains/resolve/route.ts`
- Domain validation helpers: `lib/security/domain.ts`
- Vercel integration: `lib/vercel/domains.ts`

When a request arrives for a non-root custom domain, `middleware.ts` asks the internal resolve route for the tenant slug, then rewrites to `/s/[slug]`.

## Request Lifecycle

### 1. Host Inspection and Rewrites

`middleware.ts` is the first place to understand.

It does all of the following:

- builds Content Security Policy and other security headers
- detects subdomains in local and production environments
- rewrites `app.<root-domain>` to `/platform/...`
- rewrites `ajuda.<root-domain>` to `/ajuda/...`
- rewrites tenant subdomains to `/s/[slug]`
- resolves custom domains through `/api/domains/resolve`
- sets storefront cookies for session, referrer, UTM data, and device type
- redirects `/platform` paths on the root host to the `app` subdomain

Because so much behavior starts here, small changes in `middleware.ts` can affect auth, storefront rendering, analytics, and domain routing at the same time.

### 2. Auth and Session Loading

- Better Auth is configured in `lib/auth.ts`.
- The browser-side client lives in `lib/auth-client.ts`.
- Dashboard and profile pages validate the session server-side.

`middleware.ts` uses a lightweight session-cookie check for fast routing decisions. The real session validation still happens inside layouts and actions.

### 3. Tenant Resolution

Authenticated app code usually relies on `lib/auth/get-tenant.ts`.

That helper:

- loads the Better Auth session from headers
- finds the tenant by `tenants.ownerId`
- throws if the user is not authenticated or has no tenant

The dashboard layout then enriches tenant context with entitlements, trial state, and custom-domain data before passing it into `TenantProvider`.

### 4. Admin Authorization

Admin-only pages rely on `lib/auth/require-admin.ts`.

That helper:

- loads the current session
- reads the user role from `db/schema/auth-schema`
- redirects non-admin users away from the admin surface

## Core Data Model

The most important business tables for day-to-day work are:

- `tenants` in `db/schema/tenants.ts`
- `tenant_domains` in `db/schema/tenant-domains.ts`
- `vehicles` in `db/schema/vehicles.ts`
- `leads` in `db/schema/leads.ts`
- `credit_ledger` in `db/schema/credit-ledger.ts`
- `onboarding_state` in `db/schema/onboarding.ts`

The tenant record is the center of the business model. It holds:

- dealership identity and address
- storefront branding
- plan tier and subscription status
- trial and retention dates
- AI credit balances and plate-search quotas
- Asaas billing metadata
- onboarding completion flags

## Major Workflows

### Onboarding

Source: `app/platform/(auth)/onboarding/actions.ts`

Flow:

1. Create or resume onboarding state.
2. Validate user and business data step by step.
3. Create the tenant during step 3 when the slug is chosen.
4. Persist branding and business context in later steps.
5. Mark onboarding complete and send a welcome email.

### Vehicle Management

Source: `app/platform/(dashboard)/vehicles/actions.ts`

Flow:

1. Vehicle wizard collects draft data.
2. `vehicleInsertSchema` validates the final payload.
3. Helpers in `lib/utils/vehicle.ts` generate the title, slug, and short code.
4. Plan limits are enforced before creating or reactivating a vehicle.
5. Storefront pages only expose vehicles in allowed public statuses.

### Plate Lookup

Source: `app/platform/(dashboard)/vehicles/actions-plate.ts`

Flow:

1. Check quota and read-only state.
2. Call the external plate API or local mock payload.
3. Transform the response into internal vehicle draft data.
4. Cache the remote brand logo when possible.
5. Persist an audit trail for success, partial, or failed lookup.

### AI Generation

Source: `app/platform/(dashboard)/vehicles/actions-ai.ts`

Flow:

1. Resolve tenant and vehicle context.
2. Check read-only state and available credits.
3. Build prompts and call OpenAI.
4. Debit credits for paid AI operations.
5. Persist generated descriptions or saved post text when applicable.

### Storefront Leads and Analytics

Sources:

- `app/s/[slug]/lead-actions.ts`
- `app/s/[slug]/track-actions.ts`
- `lib/security/public-abuse.ts`
- `lib/analytics/track.ts`

Flow:

1. Middleware attaches storefront cookies.
2. Public actions derive a client fingerprint from cookie, IP, and user agent.
3. Rate limits and anti-automation checks are applied.
4. Leads are stored in the database.
5. Analytics events, in-app notifications, and email notifications are triggered.

### Billing and Credit Renewal

Sources:

- `app/platform/(dashboard)/settings/billing-actions.ts`
- `app/api/webhooks/asaas/route.ts`
- `lib/asaas/webhook.ts`
- `app/api/cron/renew-credits/route.ts`

Flow:

1. Settings actions create customers, subscriptions, or one-off payments in Asaas.
2. Asaas webhooks persist raw events, enforce idempotency, and update tenant billing state.
3. Daily cron renews monthly credits and resets plate-search cycles for eligible tenants.

## Integrations

- Database: `db/index.ts`, `drizzle.config.ts`
- Better Auth: `lib/auth.ts`, `lib/auth-client.ts`
- Cloudflare R2: `lib/r2/client.ts`, `lib/r2/upload.ts`, `lib/r2/delete.ts`
- Resend: `lib/resend/client.ts` and the `lib/resend/send-*.ts` modules
- Asaas: `lib/asaas/client.ts`, `lib/asaas/webhook.ts`
- OpenAI: `app/platform/(dashboard)/vehicles/actions-ai.ts`
- Vercel Domains API: `lib/vercel/domains.ts`

## Content and Presentation

- Shared dashboard shell: `app/platform/(dashboard)/layout.tsx`
- Dashboard header and title map: `app/components/DashboardHeader.tsx`
- Dashboard navigation: `app/components/sidebar.tsx`
- Marketing page composition: `app/(marketing)/page.tsx`
- Help-center content: `content/help/*`
- Help-center content loader: `lib/help/articles.ts`

## Recommended Reading Order

1. `README.md`
2. `docs/onboarding.md`
3. `middleware.ts`
4. `app/platform/(dashboard)/layout.tsx`
5. `lib/auth.ts`
6. `db/schema/tenants.ts`
7. `docs/maintenance-map.md`
