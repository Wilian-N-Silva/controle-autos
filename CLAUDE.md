# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start dev server (Next.js 16, runs on localhost:3000)
- `npm run build` — production build
- `npm run lint` — ESLint (flat config, `eslint.config.mjs`)
- `npm run db:generate` — generate Drizzle migrations
- `npm run db:migrate` — apply pending migrations
- `npm run db:studio` — open Drizzle Studio
- `npx drizzle-kit push` — sync schema to DB (dev)

## Architecture

**Multi-tenant Next.js app** using subdomain-based routing via middleware (`middleware.ts`):

- **`app.localhost:3000`** → rewrites to `/platform` routes (authenticated dashboard)
- **`<tenant>.localhost:3000`** → rewrites to `/s/<tenant>` routes (tenant storefront)
- **Root domain** → marketing site

### Route groups

- `app/(marketing)/` — public landing page
- `app/platform/(auth)/` — login/signup/reset/verify (**Better Auth**)
- `app/platform/(dashboard)/` — authenticated dashboard
- `app/components/` — shared UI components

### Authentication (Better Auth)

Using **Better Auth** with Drizzle Adapter. Configuration in `lib/auth.ts`.
- **Fields**: `emailVerified` and `twoFactorEnabled` (via `twoFactor` plugin) are required.
- **Login Flow**: Handled client-side via `authClient` in `lib/auth-client.ts`.
- **2FA**: TOTP required for protected accounts. Codes verified via `authClient.twoFactor.verifyTotp`.

### Database (Drizzle ORM + PostgreSQL)

Schema lives in `db/schema/`. CANONICAL metadata in `db/schema/auth-schema.ts` for auth.
- Use `uuid` for IDs in core tables (`user`, `tenant`, etc).
- Use `text` for IDs in auth-linked tables if required by Better Auth.

### Technical Constraints

- **Module Isolation**: Do NOT import `postgres`, `drizzle`, or server-heavy modules into Client Components. Use `lib/tenant/url-builder.ts` for pure URL logic.
- **Middleware**: Middleware is Vercel Edge compatible. Ensure it doesn't import heavy Node.js built-ins.

### Key integrations

- **Better Auth** (v1.5+) for security.
- **Cloudflare R2** for file storage (`lib/s3/`).
- **Resend** for transactional emails.
- **Asaas** for billing.
- **OpenAI** for commercial copywriting.

## Product Context

**Controle.autos** — SaaS B2B for Brazilian vehicle dealerships. Focus on inventory management and digital commerce.

### Domain model

- **Tenant**: Dealership entity. Each has a unique slug and plan level.
- **Vehicle**: Inventory object. Managed via a multi-step wizard.
- **Leads**: Customer requests captured from vitrine/WhatsApp.
- **Credits**: Currency for AI and premium plate lookups.
