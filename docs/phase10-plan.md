# Phase 10 — Admin Panel

**Status:** Planned
**Branch:** `feature-admin-panel`
**Date:** 2026-04-06
**Depends on:** Phase 8 merged (Better Auth, entitlements, onboarding)

---

## Why Phase 10 before Phase 9

Phase 9 (Custom Domains & XML Feed) requires the project deployed on Vercel to test domain verification via Vercel Domains API. The Admin Panel has zero external dependencies and can be built and tested entirely locally.

---

## What already exists

| Component | Status |
|-----------|--------|
| Better Auth (email+password) | Working, no role system yet |
| Tenant schema with plan/billing/credits fields | Complete |
| Credit ledger with `manual_adjustment` operation type | Schema ready, no admin UI |
| Entitlements layer (Test-drive/Start/Turbo) | Complete |
| Billing events table (Asaas webhook idempotency) | Complete |
| Analytics events table | Complete |
| Leads table | Complete |

---

## Scope

### 1. Admin auth — role-based access

**Problem:** Better Auth has no role system. The `user` table has no `role` column.

**Solution:** Add a `role` column to the `user` table (`text`, default `'user'`, values: `user` | `admin`).

- **Schema change:** add `role` to `db/schema/auth-schema.ts`
- **Migration:** ALTER TABLE `user` ADD COLUMN `role` text NOT NULL DEFAULT 'user'
- **Seed admin:** manually set your user's role to `admin` via DB or seed script
- **Guard:** create `lib/auth/require-admin.ts` — reads session, checks `role === 'admin'`, throws/redirects if not

No need for Better Auth plugins — just a column check. Simple and sufficient for a single-owner SaaS.

### 2. Admin route group

**New: `app/platform/(admin)/`**

- Separate route group from `(dashboard)` — different layout (no tenant context)
- Layout: admin sidebar (Tenants, Leads, Config) + header with "Admin" badge
- Protected by `requireAdmin()` in the layout server component
- Accessible at `app.controle.autos/admin/*` (rewrite via middleware)

**Middleware update:**
- If `pathname.startsWith('/admin')` on the `app` subdomain → rewrite to `/platform/admin/...`
- Keep existing dashboard routing for non-admin paths

### 3. Tenant listing — `/admin/tenants`

**Page: `app/platform/(admin)/tenants/page.tsx`**

Server component that queries all tenants with:
- Search by business name, slug, CNPJ, owner email
- Filter by plan tier (Test-drive / Start / Turbo)
- Filter by subscription status (trialing / active / canceled / past_due)
- Sort by created date (newest first default)
- Pagination (20 per page)

**Table columns:**
| Column | Source |
|--------|--------|
| Nome da unidade | `tenants.businessName` |
| Slug | `tenants.slug` |
| Plano | `tenants.planTier` + badge |
| Status | `tenants.subscriptionStatus` + badge |
| Veiculos | count from `vehicles` table |
| Creditos | `aiMonthlyCredits + aiTopupCredits` |
| Criado em | `tenants.createdAt` |
| Acoes | Link to detail |

### 4. Tenant detail — `/admin/tenants/[id]`

**Page: `app/platform/(admin)/tenants/[id]/page.tsx`**

Two sections:

**A) Info (read-only overview)**
- Business name, CNPJ, slug, address, owner email
- Plan tier, billing cycle, subscription status
- Trial dates (ends at, grace period, data retention)
- Asaas customer/subscription IDs
- Onboarding status (completed at)
- Created/updated dates

**B) Actions (admin operations)**
- **Change plan tier** — dropdown (test_drive / start / turbo) + save. Updates `planTier`, `plateSearchesLimit`, `aiMonthlyCredits` according to entitlements.
- **Change subscription status** — dropdown + save. For fixing stuck states.
- **Adjust credits** — form: amount (positive or negative), description → inserts into `credit_ledger` with `manual_adjustment` type, updates tenant balance.
- **View storefront** — link opens `{slug}.localhost:3000` in new tab (or production URL).
- **View vehicles** — count + link to vehicles list filtered by tenant (or inline list of recent vehicles).

**Server actions: `app/platform/(admin)/tenants/actions.ts`**
- `updateTenantPlan(tenantId, planTier)` — update plan + reset entitlements
- `updateTenantStatus(tenantId, subscriptionStatus)` — update subscription status
- `adjustCredits(tenantId, amount, description)` — debit/credit + ledger entry
- `getTenantDetails(tenantId)` — full tenant data + owner info + vehicle count + credit history

### 5. Platform overview — `/admin` (homepage)

**Page: `app/platform/(admin)/page.tsx`**

Dashboard with aggregate stats:
- Total tenants (by plan tier breakdown)
- Total vehicles across platform
- Total leads (last 7 / 30 days)
- New signups (last 7 / 30 days)
- Revenue summary: active subscriptions count by plan

Simple stat cards — no charts needed for MVP.

### 6. Leads overview — `/admin/leads`

**Page: `app/platform/(admin)/leads/page.tsx`**

Cross-tenant lead stats:
- Total leads by status (new / in_progress / converted / lost)
- Recent leads table (last 50): tenant name, lead name, phone, status, created at
- No editing — just visibility for platform health monitoring

---

## Out of scope (keep simple)

These items from the original roadmap are deferred:

| Item | Reason |
|------|--------|
| Impersonation (login as tenant) | Security complexity, not needed for MVP admin |
| Plan & pricing management in DB | Constants in code are fine — admin can request code changes |
| System-wide config (feature flags, templates) | Premature — no need yet |
| Reserved slugs management | Hardcoded set is sufficient |
| Central de ajuda (CMS) | Separate initiative, needs its own PRD |

---

## Implementation order

| Step | What | Details |
|------|------|---------|
| 1 | Schema: add `role` to user table | Migration + seed admin user |
| 2 | Auth guard: `requireAdmin()` | Reads session, checks role |
| 3 | Middleware: `/admin` route handling | Rewrite to `/platform/admin/...` |
| 4 | Admin layout | Sidebar + header, role-gated |
| 5 | Admin homepage | Aggregate stats dashboard |
| 6 | Tenant listing page | Search, filter, paginate |
| 7 | Tenant detail page | Info + action forms |
| 8 | Admin actions (plan change, credit adjust, status update) | Server actions + forms |
| 9 | Leads overview page | Cross-tenant lead stats |

---

## Files to create/modify

**New files:**
```
app/platform/(admin)/
  layout.tsx                    — admin layout with sidebar + role gate
  page.tsx                      — admin overview dashboard
  tenants/
    page.tsx                    — tenant listing
    [id]/
      page.tsx                  — tenant detail + actions
    actions.ts                  — admin server actions
  leads/
    page.tsx                    — cross-tenant leads overview
lib/auth/
  require-admin.ts              — role check helper
```

**Modified files:**
```
db/schema/auth-schema.ts        — add role column
middleware.ts                    — add /admin rewrite
db/seed.ts                      — seed admin role for dev user
```

**Migration:**
```sql
ALTER TABLE "user" ADD COLUMN "role" text NOT NULL DEFAULT 'user';
```

---

## What I need from you

1. **Your user email** — so I can set it as admin in the seed/migration (or you can do it manually in DB after migration)
2. **Confirm scope** — is the simplified scope above good, or do you want any of the "out of scope" items included?
3. **Confirm:** should the admin panel be at `/admin` (under the `app` subdomain) or a separate subdomain like `admin.controle.autos`?
