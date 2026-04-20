# controle.autos

controle.autos is a multi-tenant SaaS for vehicle dealerships. The same codebase serves:

- a marketing site
- an authenticated app on the `app` subdomain
- a public storefront for each tenant
- an admin area
- billing, uploads, analytics, AI generation, and help-center content

The product focuses on inventory management, digital storefronts, lead capture,
subscription billing, and AI-assisted commercial copy for Brazilian dealerships.

## Documentation

- [Onboarding](docs/onboarding.md)
- [Architecture](docs/architecture.md)
- [Maintenance Map](docs/maintenance-map.md)
- [Server Actions Map](docs/server-actions-map.md)
- [Env and Integrations](docs/env-and-integrations.md)
- [Operations and Risks](docs/operations-and-risks.md)
- [Storefront Themes](docs/storefront-themes.md)
- [Email Templates](docs/email-templates.md)

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript 5
- Tailwind CSS 4
- PostgreSQL, commonly Neon in hosted environments, via `postgres`
- Drizzle ORM + Drizzle Kit
- Better Auth
- Cloudflare R2 for uploads
- Resend for transactional and newsletter email
- Asaas for subscriptions and one-off payments
- OpenAI for vehicle descriptions and AI post text

## Architecture Notes

Tenant routing is hostname-based and starts in `middleware.ts`:

- `app.<root-domain>` rewrites to `/platform/...` for auth, dashboard, and admin routes
- `ajuda.<root-domain>` rewrites to the public help center
- `<tenant>.<root-domain>` rewrites to `/s/<tenant>` for tenant storefronts
- custom domains resolve through `app/api/domains/resolve/route.ts`

Tenant isolation is enforced in application queries by resolving the current
tenant from the authenticated owner or storefront slug and filtering writes by
`tenantId`.

## Core Domain Model

- `tenants`: dealership identity, storefront branding, plan tier, subscription state, quotas, trial dates, and Asaas metadata
- `vehicles`: inventory records created through the multi-step wizard and exposed on storefronts when public
- `leads`: storefront form submissions and CTA tracking signals for CRM workflows
- `credit_ledger`: AI and premium lookup credit usage history
- Better Auth tables: users, sessions, accounts, verification, and two-factor state

## Repository Map

- `app/(marketing)` marketing landing page and help-center pages
- `app/platform/(auth)` login, signup, password reset, and onboarding pages
- `app/platform/(dashboard)` tenant dashboard pages and server actions
- `app/platform/admin` admin-only pages
- `app/s/[slug]` public storefront for a tenant
- `app/api/*` uploads, cron jobs, feed generation, domain resolution, and webhooks
- `db/schema/*` database schema and relations
- `lib/*` shared business logic, integrations, security helpers, and URL builders
- `content/help/*` MDX content for the public help center

## Local Setup

1. Install dependencies.

```bash
npm install
```

2. Create a local env file.

```bash
cp .env.example .env
```

3. Fill the env vars you need for your current task. For a minimal dashboard-focused setup, the usual starting point is:

- `DATABASE_URL`
- `BETTER_AUTH_URL`
- `BETTER_AUTH_SECRET`
- `NEXT_PUBLIC_ROOT_DOMAIN`
- `NEXT_PUBLIC_APP_DOMAIN`
- `API_PLACAS_USE_MOCK=true`

4. Run migrations.

```bash
npm run db:migrate
```

5. Optionally seed the database.

```bash
npm run db:seed
```

6. Start the dev server.

```bash
npm run dev
```

## Local URLs

- Marketing site: `http://localhost:3000`
- App shell: `http://app.localhost:3000`
- Help center: `http://ajuda.localhost:3000`
- Tenant storefront: `http://<tenant-slug>.localhost:3000`

The routing model is hostname-based. If you test only `http://localhost:3000`, you will miss the app and storefront behavior implemented in `middleware.ts`.

## Common Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Build the production app |
| `npm run start` | Run the built app |
| `npm run lint` | Run ESLint |
| `npm run test:security` | Run custom security checks |
| `npm run db:generate` | Generate Drizzle migration files |
| `npm run db:migrate` | Apply migrations |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:seed` | Seed development data |

## How Routing Works

1. `middleware.ts` inspects the incoming hostname.
2. `app.<root-domain>` is rewritten to `/platform/...`.
3. `ajuda.<root-domain>` is rewritten to `/ajuda/...`.
4. `<tenant>.<root-domain>` is rewritten to `/s/<tenant>`.
5. Custom domains are resolved through the internal route `app/api/domains/resolve/route.ts`.
6. Root-host traffic without a subdomain stays on the marketing site.

## Important Entry Points

- Routing and security headers: `middleware.ts`
- Better Auth config: `lib/auth.ts`
- Auth client base URL: `lib/auth-client.ts`
- Dashboard shell: `app/platform/(dashboard)/layout.tsx`
- Dashboard header: `app/components/DashboardHeader.tsx`
- Dashboard sidebar: `app/components/sidebar.tsx`
- Tenant loading helper: `lib/auth/get-tenant.ts`
- Public storefront shell: `app/s/[slug]/layout.tsx`
- Vehicle CRUD: `app/platform/(dashboard)/vehicles/actions.ts`
- Billing actions: `app/platform/(dashboard)/settings/billing-actions.ts`
- Asaas webhook entrypoint: `app/api/webhooks/asaas/route.ts`

## Generated Reference

The repository also contains generated inventory docs under `.codesight/`.

- Start with `.codesight/wiki/index.md` for orientation.
- Use `.codesight/CODESIGHT.md` when you need a broad source map.

Treat those files as generated reference, not as the main handbook.
