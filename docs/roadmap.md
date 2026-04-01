
# Roadmap — Controle.autos

**Last updated:** 2026-03-31 (Phase 4 complete)

---

## Current state

### Branch consolidation

| Branch | Status | Action |
|---|---|---|
| `feature-dashboard-new-vehicle` | Most advanced (12 commits) | Merge → `main` as new baseline |
| `mvp`, `feature-dashboard-sidebar` | Subset of above | Delete after merge |
| `feature-api-placas-integration` | Subset | Delete after merge |
| `feature-button-component` | Subset | Delete after merge |
| `feature-landing-page` | Subset | Delete after merge |
| `feature-lp-soon`, `feature-auth` | Same as main | Delete |

### What's already built

- Supabase auth (login, logout, session, middleware)
- Subdomain routing (app.* → dashboard, tenant.* → storefront, root → marketing)
- Landing page with sections (hero, plans, solutions, FAQ, founders, showcase)
- Dashboard layout (sidebar, header)
- Drizzle ORM + Supabase Postgres — 12 enums, 6 tables, migrations, seed
- Complete 5-step vehicle wizard: StepPlate → StepPricing → StepOptions → StepPhotos → StepReview
- Vehicle CRUD with server actions (create, update, delete, status transitions)
- Vehicle listing from DB + detail page + edit (prefilled wizard)
- Photo upload API route (local filesystem, temporary)
- Plate API integration (apiplacas.com.br) with mock data
- Plate-to-vehicle transform
- Zod form validation schema (aligned with Drizzle)
- AI description prompt template
- API routes for plate lookup and vehicle description
- Tenant resolution utility for server actions
- Public tenant storefront with SEO, structured data, photo gallery, WhatsApp CTA
- Internal analytics: append-only events table, session/UTM/referrer/device tracking via middleware
- Fire-and-forget track() function for store_view, vehicle_view, whatsapp_click, lead_submit, short_link_visit
- Lead capture form on vehicle detail page, submitLead server action with UTM attribution
- Dashboard /leads page with status management (new → in_progress → converted | lost)
- Short link redirect route (/v/[code]) with analytics event
- Conditional GTM / GA / Meta Pixel injection via tenants.config JSONB

### Known technical debt

1. ~~**Duplicate Vehicle type**~~ — ✅ Resolved in Phase 0. Drizzle is now the source of truth.
2. ~~**Enum mismatches**~~ — ✅ Resolved in Phase 0. All enums aligned.
3. ~~**`next.config.ts`**~~ — ✅ Resolved in Phase 0. Only `export default` remains.
4. ~~**No database**~~ — ✅ Resolved. Drizzle + Supabase Postgres running.
5. **Local photo uploads** — Photos saved to `public/uploads/` (local filesystem). Needs migration to Supabase Storage for production.
6. **Listing filters not implemented** — `/vehicles` page lists all vehicles but lacks search/filter (brand, model, plate, status).
7. **Photo ordering/cover** — No drag-to-reorder or cover photo selection yet.
8. **Analytics DB indexes** — `analytics_events` has no indexes beyond PK. Add `(tenant_id, created_at)` and `(tenant_id, event_type)` when building analytics dashboard.
9. **Tracking tag settings UI** — GTM/GA/Pixel IDs stored in `tenants.config` JSONB but no dashboard UI to configure them yet.
10. **Lead notifications** — No alerts when new leads arrive. Future: email or WhatsApp notification to tenant.

---

## Proposed file structure

New files and folders marked with `(+)`. Existing files unmarked.

```
controle-autos/
├── app/
│   ├── (marketing)/                  # existing
│   ├── api/
│   │   ├── vehicles/
│   │   │   ├── description/route.ts
│   │   │   └── lookup/route.ts
│   │   └── feed/                     (+) Phase 7
│   │       └── [tenant]/route.ts     (+) XML feed endpoint
│   ├── v/                             ✅ Phase 4
│   │   └── [code]/route.ts           ✅ short link redirect
│   ├── components/                   # existing shared UI
│   ├── platform/
│   │   ├── (auth)/                   # existing
│   │   └── (dashboard)/
│   │       ├── layout.tsx
│   │       ├── page.tsx
│   │       ├── actions.ts
│   │       ├── vehicles/
│   │       │   ├── page.tsx          ✅ listing from DB
│   │       │   ├── actions.ts        ✅ CRUD server actions
│   │       │   ├── vehicle-card.tsx   ✅ card component
│   │       │   ├── [id]/             ✅
│   │       │   │   ├── page.tsx      ✅ vehicle detail
│   │       │   │   ├── detail-client.tsx ✅ detail client component
│   │       │   │   └── edit/
│   │       │   │       └── page.tsx  ✅ edit (prefilled wizard)
│   │       │   └── new/
│   │       │       ├── page.tsx
│   │       │       ├── wizard.tsx              ✅ shared orchestrator (create + edit)
│   │       │       ├── steps/
│   │       │       │   ├── StepPlate.tsx       ✅ identification + plate lookup
│   │       │       │   ├── StepPricing.tsx     ✅ commercial data
│   │       │       │   ├── StepOptions.tsx     ✅ optionals + AI description
│   │       │       │   ├── StepPhotos.tsx      ✅ photo upload
│   │       │       │   └── StepReview.tsx      ✅ review + publish
│   │       │       ├── licensePlate.tsx
│   │       │       ├── vehicleConfirmationCard.tsx
│   │       │       └── vehicleConfirmationCardLoading.tsx
│   │       ├── leads/                ✅ Phase 4
│   │       │   ├── page.tsx          ✅ leads listing
│   │       │   ├── actions.ts        ✅ getLeads, updateLeadStatus
│   │       │   └── lead-row.tsx      ✅ lead row with status dropdown
│   │       └── settings/             (+) Phase 7
│   │           ├── page.tsx          (+)
│   │           └── domain/           (+)
│   │               └── page.tsx      (+)
│   └── s/                            ✅ Phase 3 — tenant public storefront
│       └── [slug]/                   ✅
│           ├── page.tsx              ✅ store page
│           ├── layout.tsx            ✅ tenant layout (header, footer, tracking scripts)
│           ├── actions.ts            ✅ public data fetching
│           ├── whatsapp-cta.tsx      ✅ WhatsApp CTA with click tracking
│           ├── lead-form.tsx         ✅ Phase 4 — lead capture form
│           ├── lead-actions.ts       ✅ Phase 4 — submitLead server action
│           ├── track-actions.ts      ✅ Phase 4 — tracking server actions
│           ├── tracking-scripts.tsx  ✅ Phase 4 — GTM/GA/Pixel injection
│           └── veiculo/              ✅
│               └── [vehicleSlug]/    ✅
│                   ├── page.tsx      ✅ vehicle detail + tracking + lead form
│                   └── photo-gallery.tsx ✅ photo gallery
│
├── db/                               ✅ Phase 0
│   ├── index.ts                      ✅ drizzle client + connection
│   ├── schema/                       ✅
│   │   ├── index.ts                  ✅ re-exports all schemas
│   │   ├── enums.ts                  ✅ shared PG enums
│   │   ├── tenants.ts                ✅
│   │   ├── vehicles.ts               ✅ (+ shortCode, + vehiclesRelations)
│   │   ├── vehicle-plate-queries.ts  ✅
│   │   ├── credit-ledger.ts          ✅
│   │   ├── analytics-events.ts       ✅ Phase 4 — append-only events
│   │   ├── leads.ts                  ✅ Phase 4 — lead capture + relations
│   │   └── tenant-domains.ts         (+) Phase 7
│   ├── migrations/                   ✅ auto-generated by drizzle-kit
│   └── seed.ts                       ✅ dev seed script
│
├── lib/
│   ├── auth/
│   │   └── get-tenant.ts             ✅ tenant resolution for server actions
│   ├── fonts/
│   ├── mock/
│   ├── prompts/
│   ├── analytics/
│   │   └── track.ts                 ✅ Phase 4 — fire-and-forget event tracking
│   ├── schemas/
│   │   ├── vehicle.ts               # Zod form validation (keep, align with Drizzle)
│   │   └── lead.ts                  ✅ Phase 4 — Zod lead form validation
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── proxy.ts
│   │   └── server.ts
│   └── transform/
│       └── plate-to-vehicle.ts
│
├── types/
│   ├── index.ts
│   ├── plate-api.ts                  # external API shape (keep as-is)
│   ├── vehicles.ts                   ✅ now re-exports Drizzle inferred types
│   ├── analytics.ts                  ✅ Phase 4 — AnalyticsEvent, AnalyticsEventType
│   ├── leads.ts                      ✅ Phase 4 — Lead, LeadInsert, LeadStatus
│   └── tenant-config.ts             ✅ Phase 4 — TenantConfig (GTM/GA/Pixel IDs)
│
├── drizzle.config.ts                 ✅ Phase 0
├── middleware.ts
├── next.config.ts
└── package.json
```

---

## Phases

### Phase 0 — Drizzle Setup & Consolidation ✅ DONE

**Goal:** Database foundation with all core tables in a running Postgres.

**Branch:** `feature-drizzle-setup` (merged from `feature-dashboard-new-vehicle` → `main` first)

**Completed:**
1. ✅ Merged `feature-dashboard-new-vehicle` → `main` (fast-forward)
2. ✅ Installed `drizzle-orm`, `drizzle-kit`, `postgres`
3. ✅ Created `drizzle.config.ts`
4. ✅ Created `db/schema/enums.ts` — 11 PG enums (plan_tier, vehicle_status, vehicle_type, body_type, fuel_type, transmission_type, usage_unit_type, lead_status, subscription_status, credit_operation_type, domain_status)
5. ✅ Created `db/schema/tenants.ts` — 18 columns per PRD 11.1
6. ✅ Created `db/schema/vehicles.ts` — 30 columns per PRD 9.1
7. ✅ Created `db/schema/vehicle-plate-queries.ts` — 9 columns per PRD 11.4
8. ✅ Created `db/schema/credit-ledger.ts` — 7 columns per PRD 11.3
9. ✅ Created `db/index.ts` — drizzle client
10. ✅ First migration generated (0000_steady_zuras.sql — 11 enums, 4 tables, 3 FKs)
11. ✅ Created `db/seed.ts` — dev tenant + sample Honda Civic
12. ✅ Added npm scripts: `db:generate`, `db:migrate`, `db:studio`, `db:seed`
13. ✅ Reconciled types: Vehicle/VehicleInsert now inferred from Drizzle, Zod schema renamed to `vehicleFormSchema` with aligned enums, all components updated to use `VehicleInsert`
14. ✅ Fixed `next.config.ts` dual export (removed `module.exports`, kept only `export default`)
15. ✅ Added `DATABASE_URL` to `.env.example`
16. ✅ TypeScript compiles clean (zero errors)

### Phase 1 — Vehicles Core ✅ DONE

**Goal:** Complete wizard, CRUD, and listing with real persistence.

**Branch:** `feature-vehicles-core`

**Completed:**
1. ✅ Created 3 new wizard steps: StepOptions (optionals + AI description), StepPhotos (upload), StepReview (review + publish) — original StepData/StepTechnical merged into StepOptions for simpler UX
2. ✅ Shared wizard orchestrator (`vehicles/new/wizard.tsx`) reused by create and edit flows
3. ✅ Wired StepReview submit → server action (`vehicles/actions.ts`) → `db.insert(vehicles)`
4. ✅ Enhanced `/vehicles` listing: queries from DB with vehicle cards (`vehicle-card.tsx`)
5. ✅ Created `/vehicles/[id]` — detail view (`detail-client.tsx`) with full vehicle info
6. ✅ Created `/vehicles/[id]/edit` — prefilled wizard for editing existing vehicles
7. ✅ Vehicle status transitions (available ↔ reserved ↔ sold/hidden) via server actions
8. ✅ Vehicle delete via server action with confirmation
9. ✅ Photo upload API route (local `public/uploads/` — temporary, Supabase Storage in a later phase)
10. ✅ `shortCode` column (nanoid 10) added to vehicles schema for future short links (Phase 6)
11. ✅ Slug auto-generated: `{brand}-{model}-{yearModel}-{nanoid(8)}`
12. ✅ Tenant resolution utility (`lib/auth/get-tenant.ts`) for server actions
13. ✅ DB connection verified — Supabase project recreated, `drizzle-kit push` + seed successful
14. ✅ TypeScript compiles clean (zero errors)

**Deferred to later:**
- Photo ordering + cover photo selection
- Listing filters (brand, model, plate, status)
- Supabase Storage migration (currently using local uploads)

### Phase 2 — Plate Integration Hardening ✅ DONE

**Goal:** Production-ready plate lookup with audit trail and graceful fallback.

**Branch:** `feature-vehicles-core` (continued from Phase 1)

**Completed:**
1. ✅ Moved plate lookup to server action (`vehicles/actions-plate.ts`) — no more client-side API route
2. ✅ Every lookup persists raw payload to `vehicle_plate_queries` with status (success/partial/error) and detected missing fields
3. ✅ Enhanced StepPlate UI: field-origin indicators (green border + "via placa" for API-filled, amber border + "preencher" for missing), contextual banners
4. ✅ Partial returns handled gracefully (RF-020): missing field count shown, form never blocked, manual completion allowed
5. ✅ Imported vehicle detection (RF-021): `isImported` flag based on payload characteristics (lowercase keys, origem, nacionalidade), blue "Importado" badge on confirmation card, dedicated info banner
6. ✅ VehicleConfirmationCard handles missing data gracefully (dashes for absent fields, "Dados parciais" label)
7. ✅ Removed old `/api/vehicles/lookup` API route — all lookups go through server action
8. ✅ Removed unused `handleLookup` test function from dashboard actions
9. ✅ TypeScript compiles clean (zero errors)

### Phase 3 — Public Tenant Site ✅ DONE

**Goal:** Each tenant has a public storefront with vehicle pages.

**Branch:** `feature-public-site`

**Completed:**
1. ✅ `app/s/[slug]/page.tsx` — store page (logo, name, color, vehicle grid)
2. ✅ `app/s/[slug]/veiculo/[vehicleSlug]/page.tsx` — vehicle detail page
3. ✅ Dynamic SEO metadata (title, description, Open Graph) + JSON-LD structured data
4. ✅ WhatsApp CTA component with pre-filled message
5. ✅ Visibility rules: only `available` + `reserved` shown; reserved gets badge
6. ✅ Tenant layout with header (logo, WhatsApp link, location) and footer
7. ✅ Photo gallery component with navigation

### Phase 4 — Analytics, Leads & Short Links ✅ DONE

**Goal:** Internal analytics foundation, lead capture/CRM, short link redirects, and third-party tracking tags.

**Branch:** `feature-analytics-leads`

**Completed:**
1. ✅ `db/schema/analytics-events.ts` — append-only events table with session/UTM/device fields
2. ✅ `db/schema/leads.ts` — leads table with status management and UTM attribution
3. ✅ `analyticsEventTypeEnum`: store_view, vehicle_view, whatsapp_click, lead_submit, phone_click, short_link_visit
4. ✅ Middleware: session (`_ca_sid`), UTM (`_ca_utm`), referrer (`_ca_ref`), device (`_ca_dev`) cookies for storefront visitors
5. ✅ `lib/analytics/track.ts` — fire-and-forget server-side event recording (never blocks UI)
6. ✅ Storefront instrumentation: store_view (SSR), vehicle_view (SSR), whatsapp_click (client → server action)
7. ✅ Lead form component on vehicle detail page → submitLead server action → lead_submit event
8. ✅ Dashboard `/leads` page with status management (new → in_progress → converted | lost)
9. ✅ `/v/[code]` short link redirect route — resolves vehicle shortCode, fires short_link_visit event
10. ✅ Conditional GTM / GA / Meta Pixel script injection via `tenants.config` JSONB
11. ✅ Drizzle relations for vehicles, leads, and analytics_events
12. ✅ TypeScript compiles clean, build passes

**Deferred to later:**
- Analytics dashboard UI (data accumulates, dashboard in a future phase)
- Settings UI for tracking tag IDs (set via DB for now)
- QR code generation component (short link redirect works)
- Phone click tracking wiring (server action defined, no phone CTA component yet)
- Lead notifications (email/WhatsApp alerts on new leads)
- Lead notes/assignment to sellers
- Database indexes on analytics_events (add when building dashboard)

### Phase 5 — AI & Credits

**Goal:** AI-generated descriptions with credit-controlled usage.

**Branch:** `feature-ai-credits`

1. Wire credit balance to tenant record (monthly + topup)
2. AI description endpoint: check balance → call LLM → debit ledger → save to vehicle
3. Post template engine: variable substitution from vehicle data
4. Dashboard credit balance display + usage history

### Phase 6 — QR Codes, Analytics Dashboard & Enhancements

**Goal:** QR code visualization, analytics dashboard for tenants, and deferred Phase 4 enhancements.

**Branch:** `feature-analytics-dashboard`

1. QR code generation component (client-side) + download button for vehicle short links
2. Analytics dashboard page: storefront visits, vehicle views, top vehicles, WhatsApp clicks, lead submissions, traffic sources
3. UTM campaign breakdown and top referrers
4. Phone CTA component + phone_click event wiring
5. Lead notifications (optional: email or WhatsApp alert on new lead)
6. Database indexes on analytics_events for dashboard query performance

### Phase 7 — Domains, Billing & XML

**Goal:** Plan enforcement, custom domains, and XML feed.

**Branch:** `feature-domains-billing-xml`

1. Create `db/schema/tenant-domains.ts`
2. Domain verification flow UI in `/settings/domain`
3. Plan enforcement: vehicle count limits per tier (10/30/70)
4. XML feed endpoint: `GET /api/feed/[tenant]`
5. Billing integration
6. Credit monthly renewal on subscription confirmation
7. Settings UI for tracking tag IDs (GTM, GA, Meta Pixel)

---

## Type strategy

After Phase 0, the source-of-truth chain:

```
Drizzle schema (db/schema/*.ts)
  → inferred DB types (select/insert)
    → Zod schemas (lib/schemas/) for form/API input validation
      → PlateApiResponse (types/plate-api.ts) stays independent (external API shape)
```

`types/vehicles.ts` now re-exports `Vehicle` and `VehicleInsert` inferred from the Drizzle schema — no longer a manual type definition.
