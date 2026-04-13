# Operations and Risks

This document highlights the files and flows that deserve extra caution during maintenance.

## Highest Blast-Radius Files

| File | Why it matters |
| --- | --- |
| `middleware.ts` | Controls hostname routing, CSP, storefront cookies, redirects, and custom-domain resolution. |
| `db/schema/tenants.ts` | Central business table for onboarding, branding, trial state, billing, quotas, and plan state. |
| `lib/auth.ts` | Better Auth configuration, trusted origins, password reset, and verification-email integration. |
| `lib/auth-client.ts` | Frontend auth client base URL. Easy place to break auth between environments. |
| `app/platform/(auth)/onboarding/actions.ts` | Creates tenants, manages trial dates, and completes the initial setup flow. |
| `app/platform/(dashboard)/vehicles/actions.ts` | Core CRUD for inventory plus plan-limit enforcement and R2 cleanup. |
| `app/platform/(dashboard)/settings/billing-actions.ts` | Paid-plan activation, cancellation, reactivation, and plan-change logic. |
| `app/api/webhooks/asaas/route.ts` | Billing webhook entrypoint and retry behavior. |
| `lib/asaas/webhook.ts` | Idempotency, billing state transitions, and email side effects. |
| `app/platform/(dashboard)/settings/domains-actions.ts` | Custom-domain lifecycle and Vercel sync. |
| `lib/vercel/domains.ts` | Direct Vercel Domains API calls. |
| `lib/r2/client.ts` | Shared storage client for uploads and asset deletion. |
| `lib/resend/client.ts` | Shared email client used by transactional and admin email flows. |

## Routing Risk

If you change host-based routing, test all of these afterward:

1. `http://localhost:3000`
2. `http://app.localhost:3000/login`
3. `http://app.localhost:3000/vehicles`
4. `http://ajuda.localhost:3000`
5. `http://<tenant>.localhost:3000`
6. a custom-domain storefront if the environment supports one

Why this area is risky:

- `middleware.ts` mixes rewrites, redirects, security headers, and cookie behavior.
- The `app` subdomain path depends on a lightweight session-cookie check before the server validates the full session.
- The custom-domain resolver uses an internal token and a separate API hop.

## Schema Risk

Schema changes to `tenants` and `vehicles` can ripple through most of the product.

Before changing those tables:

1. search the app for the field name
2. check the relevant Zod schema under `lib/schemas/`
3. check any derived UI assumptions in dashboard and storefront components
4. verify webhook, onboarding, and admin flows still set valid values

## Billing Risk

Billing logic is split between user-triggered actions, webhook handling, and cron jobs.

Main files:

- `app/platform/(dashboard)/settings/billing-actions.ts`
- `app/api/webhooks/asaas/route.ts`
- `lib/asaas/webhook.ts`
- `app/api/cron/renew-credits/route.ts`

Watch for these failure modes:

- plan tier changes without matching credit or quota changes
- webhook idempotency gaps
- pending subscriptions that never become active
- cancellation dates that do not line up with renewal dates
- missing Asaas customer IDs on tenants moved into paid plans manually

## Upload Risk

Uploads are more than a raw file write.

The upload pipeline can include:

- MIME validation
- upload-kind validation
- image optimization
- SVG sanitization
- R2 upload
- later R2 deletion on vehicle removal

Main files:

- `app/api/vehicles/upload/route.ts`
- `app/api/profile/upload/route.ts`
- `lib/images/upload-policy.ts`
- `lib/images/optimize.ts`
- `lib/images/sanitize-logo-svg.ts`
- `lib/r2/upload.ts`
- `lib/r2/delete.ts`

If uploads fail, inspect both the request validation path and the R2 env configuration.

## Public Abuse and Lead Quality Risk

Storefront lead capture depends on cookies, IP-derived fingerprints, and rate limits.

Main files:

- `middleware.ts`
- `app/s/[slug]/lead-actions.ts`
- `app/s/[slug]/track-actions.ts`
- `lib/security/public-abuse.ts`
- `lib/security/audit.ts`

If you change storefront forms or CTA behavior, make sure you do not silently bypass:

- honeypot checks
- minimum form-fill time checks
- per-action rate limits
- security-event logging

## Env Risk

The env surface is easy to misread because not every variable is centralized in `lib/env.ts`.

Operational rule:

- update `.env.example`
- update `lib/env.ts` if the variable should be validated there
- search for all direct `process.env` usage before shipping

See `docs/env-and-integrations.md` for the grouped env map.

## Safe Change Checklist

Use this short checklist before merging non-trivial changes.

1. Did you test the correct hostname, not just `localhost:3000`?
2. Did you check whether the feature is tenant-scoped, admin-scoped, or public?
3. Did you confirm any relevant env vars exist in the target environment?
4. Did you verify the main mutation path and the read path both still work?
5. Did you inspect related webhook, cron, or cleanup side effects?

## Generated Source Maps

When you need a fast inventory, use:

- `.codesight/wiki/index.md`
- `.codesight/CODESIGHT.md`

Those files are useful for navigation, but source files remain the final authority.
