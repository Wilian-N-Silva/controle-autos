# Env and Integrations

This file groups environment variables by integration and points to the source files that actually use them.

## Important Reality Check

Env handling is mixed today.

- `.env.example` lists the broad expected surface.
- `lib/env.ts` validates only a small subset and provides defaults for local development.
- Many runtime paths still read `process.env` directly.

When you add or rename an env var, check all three places:

1. `.env.example`
2. `lib/env.ts`
3. direct `process.env` usage in the calling modules

## Public Domains and Routing

| Variable | Used by | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_ROOT_DOMAIN` | `middleware.ts`, `lib/auth.ts`, `lib/tenant/url-builder.ts`, multiple UI modules | Root hostname like `localhost:3000` or `controle.autos`. |
| `NEXT_PUBLIC_APP_DOMAIN` | `lib/env.ts`, `lib/auth-client.ts`, onboarding and billing email builders | App hostname, usually `app.<root-domain>`. |
| `NEXT_PUBLIC_SHORT_DOMAIN` | `app/platform/(dashboard)/vehicles/[id]/qr/format-helpers.ts` | Optional separate domain for short links. |
| `NEXT_PUBLIC_APP_URL` | `lib/auth-client.ts` | Full app origin with scheme. Highest-priority auth client base URL. |

Local defaults in code assume `localhost:3000` and `app.localhost:3000` when these values are not present.

## Database

| Variable | Used by | Notes |
| --- | --- | --- |
| `DATABASE_URL` | `db/index.ts`, `drizzle.config.ts`, `db/seed.ts`, `lib/env.ts` | Required for any app flow that touches the database. |

## Better Auth and Internal Security

| Variable | Used by | Notes |
| --- | --- | --- |
| `BETTER_AUTH_URL` | Better Auth runtime, `lib/env.ts` | Normally set to the app origin. |
| `BETTER_AUTH_SECRET` | Better Auth runtime, `middleware.ts`, `app/api/domains/resolve/route.ts`, `lib/env.ts` | Also acts as a fallback for internal-token validation if no dedicated token is set. |
| `INTERNAL_DOMAIN_RESOLVE_TOKEN` | `middleware.ts`, `app/api/domains/resolve/route.ts` | Dedicated secret for internal custom-domain resolution. Preferred over reusing `BETTER_AUTH_SECRET`. |
| `NEWSLETTER_UNSUBSCRIBE_SECRET` | `lib/newsletter/unsubscribe-token.ts` | Signs unsubscribe links. |

## Cloudflare R2

| Variable | Used by | Notes |
| --- | --- | --- |
| `R2_ACCOUNT_ID` | `lib/r2/client.ts` | Builds the R2 API endpoint. |
| `R2_ACCESS_KEY_ID` | `lib/r2/client.ts` | R2 credential. |
| `R2_SECRET_ACCESS_KEY` | `lib/r2/client.ts` | R2 credential. |
| `R2_BUCKET_NAME` | `lib/r2/client.ts` | Bucket used for uploaded assets. |
| `R2_PUBLIC_URL` | `lib/r2/client.ts`, `lib/r2/delete.ts` | Public base URL for uploaded assets. |

Uploads enter through:

- `app/api/vehicles/upload/route.ts`
- `app/api/profile/upload/route.ts`

## Resend Email

| Variable | Used by | Notes |
| --- | --- | --- |
| `RESEND_API_KEY` | `lib/resend/client.ts`, `lib/env.ts` | Required for all transactional and newsletter email. |
| `RESEND_FROM_EMAIL` | `lib/resend/client.ts`, `lib/env.ts` | Product/support sender. Recommended: `controle.autos <notificacoes@controle.autos>`. |
| `RESEND_BILLING_FROM_EMAIL` | `lib/resend/client.ts`, `lib/env.ts` | Billing sender. Recommended: `controle.autos Financeiro <financeiro@controle.autos>`. |
| `RESEND_NEWSLETTER_FROM_EMAIL` | `lib/resend/client.ts`, `lib/env.ts` | Newsletter sender. Recommended: `controle.autos <newsletter@controle.autos>`. |
| `SUPPORT_EMAIL` | `lib/resend/client.ts`, `lib/resend/send-support-ticket.ts`, `lib/env.ts` | Support inbox and transactional reply-to. Recommended: `suporte@controle.autos`. |
| `BILLING_EMAIL` | `lib/resend/client.ts`, `lib/env.ts` | Billing reply-to. Recommended: `financeiro@controle.autos`. |
| `CONTACT_EMAIL` | `lib/resend/client.ts`, `lib/env.ts` | General contact and newsletter reply-to. Recommended: `contato@controle.autos`. |
| `PRIVACY_EMAIL` | `lib/env.ts` | LGPD/privacy operational alias. Recommended: `privacidade@controle.autos`. |
| `SECURITY_EMAIL` | `lib/env.ts` | Security report operational alias. Recommended: `security@controle.autos`. |

Email modules live under `lib/resend/` and include welcome, verification, reset password, lead notifications, newsletters, trial-expiring reminders, and billing notifications. Shared editable layout primitives live in `lib/resend/templates/components.tsx`.

## Asaas Billing

| Variable | Used by | Notes |
| --- | --- | --- |
| `ASAAS_API_KEY` | `lib/asaas/client.ts` | Required for customer, subscription, and payment calls. |
| `ASAAS_SANDBOX` | `lib/asaas/client.ts` | Switches between sandbox and production base URLs. |
| `ASAAS_WEBHOOK_TOKEN` | `lib/asaas/webhook.ts`, `app/api/webhooks/asaas/route.ts` | Validates incoming webhook requests. |

Main code paths:

- UI actions: `app/platform/(dashboard)/settings/billing-actions.ts`
- Webhook route: `app/api/webhooks/asaas/route.ts`
- Webhook handlers: `lib/asaas/webhook.ts`

## OpenAI

| Variable | Used by | Notes |
| --- | --- | --- |
| `OPENAI_API_KEY` | `app/platform/(dashboard)/vehicles/actions-ai.ts` | Read by the OpenAI SDK constructor. |

AI is used for:

- vehicle descriptions
- social post generation

## Email Preview Scripts

| Variable | Used by | Notes |
| --- | --- | --- |
| `EMAIL_PREVIEW_DIR` | `scripts/render-email-previews.tsx` | Optional override for the static HTML preview output folder. Defaults to the OS temp directory. |

## Plate API

| Variable | Used by | Notes |
| --- | --- | --- |
| `API_PLACAS_ENDPOINT` | `app/platform/(dashboard)/vehicles/actions-plate.ts`, `lib/cache-brand-logo.ts` | Base endpoint for plate lookups and brand-logo host allowlisting. |
| `API_PLACAS_KEY` | `app/platform/(dashboard)/vehicles/actions-plate.ts` | Auth token for the plate API. |
| `API_PLACAS_USE_MOCK` | `app/platform/(dashboard)/vehicles/actions-plate.ts`, `lib/env.ts` | Set to `true` for local development without the external service. |
| `API_PLACAS_LOGO_HOSTS` | `lib/cache-brand-logo.ts` | Comma-separated allowlist for remote logo downloads. |

If `API_PLACAS_USE_MOCK=true`, local vehicle import can work without the external API.

## Vercel Custom Domains

| Variable | Used by | Notes |
| --- | --- | --- |
| `VERCEL_API_TOKEN` | `lib/vercel/domains.ts` | Auth token for Vercel Domains API. |
| `VERCEL_PROJECT_ID` | `lib/vercel/domains.ts` | Target project for domain operations. |
| `VERCEL_TEAM_ID` | `lib/vercel/domains.ts` | Optional, needed when the project belongs to a team scope. |

This integration is exercised through `app/platform/(dashboard)/settings/domains-actions.ts`.

## Cron and Scheduled Jobs

| Variable | Used by | Notes |
| --- | --- | --- |
| `CRON_SECRET` | `app/api/cron/renew-credits/route.ts`, `app/api/cron/trial-expiring/route.ts` | Bearer-token protection for cron endpoints. |

Current cron routes:

- `app/api/cron/renew-credits/route.ts`
- `app/api/cron/trial-expiring/route.ts`

## Minimum Useful Local Profiles

### Dashboard and onboarding only

- `DATABASE_URL`
- `BETTER_AUTH_URL`
- `BETTER_AUTH_SECRET`
- `NEXT_PUBLIC_ROOT_DOMAIN=localhost:3000`
- `NEXT_PUBLIC_APP_DOMAIN=app.localhost:3000`
- `API_PLACAS_USE_MOCK=true`

### Add uploads

Also configure all `R2_*` vars.

### Add email flows

Also configure:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- optionally `RESEND_BILLING_FROM_EMAIL`
- optionally `RESEND_NEWSLETTER_FROM_EMAIL`

### Add billing flows

Also configure:

- `ASAAS_API_KEY`
- `ASAAS_SANDBOX`
- `ASAAS_WEBHOOK_TOKEN`
- `CRON_SECRET`

### Add custom domains

Also configure:

- `INTERNAL_DOMAIN_RESOLVE_TOKEN`
- `VERCEL_API_TOKEN`
- `VERCEL_PROJECT_ID`
- optionally `VERCEL_TEAM_ID`

## Recommended Maintenance Rule

When a feature fails in one environment but not another, check the env path before changing code. A large share of routing, billing, and asset problems in this codebase can be traced back to missing or mismatched env configuration.

`NODE_ENV` and `CI` are intentionally runtime-provided rather than listed as assignable `.env.example` keys. In particular, avoid `CI=false` in local env files because Playwright treats any non-empty `CI` string as enabled.
