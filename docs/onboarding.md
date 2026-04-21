# Onboarding

This guide is for a developer who needs to run the project locally, understand the hostname model, and verify the main user flows without reverse-engineering the codebase first.

## Prerequisites

- Node.js 20+
- npm
- A PostgreSQL database
- A populated `.env` file based on `.env.example`

## First-Time Setup

1. Install dependencies.

```bash
npm install
```

2. Create your local env file.

```bash
cp .env.example .env
```

3. Set at least these values for a basic local app:

- `DATABASE_URL`
- `BETTER_AUTH_URL`
- `BETTER_AUTH_SECRET`
- `NEXT_PUBLIC_ROOT_DOMAIN=localhost:3000`
- `NEXT_PUBLIC_APP_DOMAIN=app.localhost:3000`
- `API_PLACAS_USE_MOCK=true`

4. Apply database migrations.

```bash
npm run db:migrate
```

5. Optionally seed sample data.

```bash
npm run db:seed
```

6. Start the app.

```bash
npm run dev
```

## Local URL Model

The project does not behave like a single-host Next.js app.

- `http://localhost:3000` serves the marketing site.
- `http://app.localhost:3000` serves the authenticated platform.
- `http://ajuda.localhost:3000` serves the public help center.
- `http://<tenant-slug>.localhost:3000` serves a tenant storefront.

`middleware.ts` is responsible for rewriting these hosts to the internal route groups.

## What Happens During Onboarding

The onboarding flow lives in `app/platform/(auth)/onboarding/`.

- `actions.ts` owns the server-side flow.
- `getOnboardingState()` creates or resumes the per-user onboarding state.
- `saveOnboardingStep()` validates required step data and creates the tenant on step 3.
- `saveOptionalStep()` persists branding and business context after the tenant exists.
- `completeOnboarding()` marks both onboarding state and tenant onboarding as complete, then sends a welcome email asynchronously.

Important implementation detail: tenant creation happens before the final completion step. If onboarding feels half-complete in development, inspect both the `onboarding_state` and `tenants` records.

## First Smoke Check

Run this checklist after a fresh setup.

1. Open `http://localhost:3000` and verify the marketing landing page loads.
2. Open `http://app.localhost:3000/signup` and create a user.
3. Complete onboarding at `http://app.localhost:3000/onboarding`.
4. After completion, confirm you land in the dashboard on `http://app.localhost:3000/vehicles` or another platform page.
5. Create a vehicle from `http://app.localhost:3000/vehicles/new`.
6. Open `http://<tenant-slug>.localhost:3000` and confirm the storefront renders the tenant branding and published inventory.
7. Visit `http://app.localhost:3000/settings` and test logo or favicon upload if R2 is configured.
8. If you have an admin user, open `http://app.localhost:3000/admin` and verify the admin shell loads.

## Database Workflow

Database files live under `db/`.

- `db/index.ts` creates the shared Drizzle connection.
- `db/schema/index.ts` re-exports the schema.
- `db/schema/tenants.ts` is the highest-impact schema file.
- `drizzle.config.ts` points Drizzle Kit at `db/schema/index.ts`.

Use these commands during development:

```bash
npm run db:generate
npm run db:migrate
npm run db:studio
```

Use `npm run db:seed` when you want repeatable local data without manually stepping through every UI flow.

## Debugging Start Points

- Routing issues: `middleware.ts`
- App auth issues: `lib/auth.ts`, `lib/auth-client.ts`
- Tenant lookup issues: `lib/auth/get-tenant.ts`, `db/schema/tenants.ts`
- Onboarding issues: `app/platform/(auth)/onboarding/actions.ts`
- Storefront routing issues: `app/s/[slug]/actions.ts`, `app/s/[slug]/layout.tsx`
- Custom domain issues: `app/api/domains/resolve/route.ts`, `lib/security/domain.ts`, `lib/vercel/domains.ts`
- Upload issues: `app/api/vehicles/upload/route.ts`, `app/api/profile/upload/route.ts`, `lib/images/*`, `lib/r2/*`

## Reference Material

- Human-maintained docs live under `docs/`.
- Generated inventory lives under `.codesight/`.
- Start with `.codesight/wiki/index.md` if you need a fast file map.
