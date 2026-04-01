# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start dev server (Next.js 16, runs on localhost:3000)
- `npm run build` — production build
- `npm run lint` — ESLint (flat config, `eslint.config.mjs`)
- `npm run db:generate` — generate Drizzle migrations from schema changes
- `npm run db:migrate` — apply pending migrations to the database
- `npm run db:studio` — open Drizzle Studio (DB browser)
- `npm run db:seed` — seed dev database with sample tenant + vehicle

## Architecture

**Multi-tenant Next.js app** using subdomain-based routing via middleware (`middleware.ts`):

- **`app.localhost:3000`** (subdomain `app`) → rewrites to `/platform` routes (authenticated dashboard)
- **`<tenant>.localhost:3000`** → rewrites to `/s/<tenant>` routes (tenant storefront)
- **Root domain** (no subdomain) → marketing site

### Route groups

- `app/(marketing)/` — public landing page
- `app/platform/(auth)/` — login/signup (Supabase Auth)
- `app/platform/(dashboard)/` — authenticated dashboard with vehicle management
- `app/components/` — shared UI components (sidebar, header, button, toggle)

### Database (Drizzle ORM + PostgreSQL)

Schema lives in `db/schema/`. Connection client in `db/index.ts`. Config in `drizzle.config.ts`.

**Tables:**
- `tenants` — dealership (owner, slug, plan, credits, config)
- `vehicles` — final valid vehicles (NOT NULL on required fields, only saved after wizard completion)
- `vehicle_plate_queries` — raw API payload audit trail
- `credit_ledger` — credit movement log (positive = credit, negative = debit)

**Enums** defined in `db/schema/enums.ts` — plan_tier, vehicle_status, vehicle_type, body_type, fuel_type, transmission_type, usage_unit_type, lead_status, credit_operation_type, subscription_status, domain_status.

### Type strategy

```
Drizzle schema (db/schema/*.ts)       → canonical source of truth
  → InferSelectModel = Vehicle        → read types (types/vehicles.ts)
  → InferInsertModel = VehicleInsert  → write/form types
Zod schema (lib/schemas/vehicle.ts)   → form input validation (vehicleFormSchema)
PlateApiResponse (types/plate-api.ts) → external API shape (independent)
```

### Key integrations

- **Supabase** for auth (`lib/supabase/` — client, server, proxy/middleware helpers)
- **Zod** for form validation (`lib/schemas/`)
- **External API**: Brazilian license plate lookup via `apiplacas.com.br` (`lib/transform/`, `types/plate-api.ts`)

### Dashboard vehicle flow

Multi-step form at `/vehicles/new` with steps in `steps/` (StepPlate → StepPricing → more steps TBD). License plate input triggers external API lookup, transformed via `lib/transform/plate-to-vehicle.ts`, displayed in confirmation card. All step components use `Partial<VehicleInsert>` as their data type.

### Environment variables

- `DATABASE_URL` — PostgreSQL connection string for Drizzle
- `NEXT_PUBLIC_ROOT_DOMAIN` — root domain for subdomain detection (defaults to `localhost:3000`)
- Supabase env vars (URL, anon key) required for auth
- `API_PLACAS_ENDPOINT`, `API_PLACAS_KEY` — plate lookup API credentials

## Product context (from prd.md — stored in Obsidian vault, not in repo)

**Controle.autos** — SaaS B2B for Brazilian vehicle dealerships (revendas). Focus is front-office: digital presence, inventory, lead capture, AI content, commercial agility. Not back-office (finance, contracts, fiscal).

### Domain model

- **Tenant** = dealership (loja). Each has slug, plan tier (Lite/Elite/Pro), AI credits.
- **Vehicle** — only persisted to `vehicles` table when all required fields are complete (wizard final step). Plate API data is assistive, not authoritative.
- **Credits** — monthly (reset per plan) + top-up (cumulative). Monthly consumed first. Every AI operation debits the ledger.
- **Leads** — status: new → in_progress → converted/lost. Captured via form or WhatsApp click.
- **Vehicle status**: `available`, `reserved` (visible with badge), `sold`, `hidden` (both hidden from public).

### Reserved subdomains

`app`, `www`, `api`, `admin`, `mail`, `blog`, `docs`, `help` — cannot be used as tenant slugs.

### Implementation phases (see roadmap.md in Obsidian vault)

0. Drizzle setup & consolidation (done)
1. Vehicles core — complete wizard, CRUD, listing, photo upload
2. Plate integration hardening — server-side, audit trail, fallback UI
3. Public site — tenant page, vehicle page, SEO, CTA
4. Leads & CRM
5. AI & credits
6. QR + short links
7. Domains, billing & XML
