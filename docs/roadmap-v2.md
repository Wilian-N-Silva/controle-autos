# Roadmap V2 — controle.autos

**Date:** 2026-04-07 (updated)
**Context:** Phases 0–8 and 10 complete. This roadmap covers all remaining work, organized by priority and value.

---

## Summary

| Phase | Name | Needs Vercel? | Status |
|-------|------|:---:|--------|
| 0–8 | Foundation → Entitlements | | Done |
| 10 | Admin Panel | | Done |
| 11 | Production Readiness | | Planned |
| 12 | Communications & Notifications | | Planned |
| 13 | Portal Integration & AI | | Planned |
| 14 | UX & CRM Polish | | Planned |
| 15 | Custom Domains | **YES** | Blocked |
| -- | Backlog | | Deferred indefinitely |

**Note:** Phase 11 includes the Central de Ajuda (Help Center) as a day-one launch requirement.

---

## Phase 11 — Production Readiness

**Goal:** Resolve all blockers that prevent a production deploy.
**Branch:** `feature-production-readiness`
**Priority:** Critical
**Needs Vercel:** No

Without these, the app cannot launch.

### 11.1 — Central de Ajuda (Help Center)

**Why critical:** Day-one requirement per PRD. Target audience has low digital maturity — structured help articles reduce support load, improve onboarding completion, and prevent churn from confusion.

**PRD:** `docs/PRD_Central_de_Ajuda_controleautos.md`

**Scope:**
1. MDX content system — `content/help/` directory with frontmatter-based articles
2. Help routes at `/ajuda`, `/ajuda/[categoria]`, `/ajuda/[categoria]/[slug]` (root domain, marketing layout)
3. Category definitions in `lib/help/categories.ts`
4. Article reader utilities in `lib/help/articles.ts` (filesystem-based, no DB)
5. Custom MDX components: `<Callout>`, `<Steps>`, `<Video>`, `<RelatedArticles>`
6. Client-side search via JSON index
7. SEO metadata per article
8. 8 launch articles (5 essential + 3 secondary)
9. Contextual links from dashboard sidebar, banners, and settings

**Dependencies:** `next-mdx-remote`, `gray-matter`
**Effort:** Medium

### 11.2 — Photo storage migration to Cloudflare R2

**Why critical:** Vercel has ephemeral filesystem — `public/uploads/` won't persist across deploys or function invocations. Every photo uploaded today is lost on redeploy.

**Plan:** `docs/r2-photo-storage.md`

**Scope:**
1. Create `lib/r2/` — S3-compatible client, upload helper, delete helper
2. Update `app/api/vehicles/upload/route.ts` — replace `writeFile` with R2 `PutObject`
3. Add photo deletion on vehicle delete and logo replacement
4. Update `next.config.ts` — add R2 domain to `remotePatterns`
5. Add env vars: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`

**Dependency:** `@aws-sdk/client-s3`
**Effort:** Small-medium

### 11.3 — Credit renewal automation

**Why critical:** Without this, monthly AI credits never reset. Tenants on Start/Turbo would run out of credits permanently after month 1.

**Scope:**
1. Create `app/api/cron/credit-renewal/route.ts` — protected API route that:
   - Queries all tenants where `lastCreditRenewal` is older than 30 days (or null) AND `subscriptionStatus = 'active'`
   - Resets `aiMonthlyCredits` to plan entitlement value
   - Updates `lastCreditRenewal` to now
   - Inserts `monthly_renewal` entry in `credit_ledger`
2. Protect with a `CRON_SECRET` env var (bearer token check)
3. Configure via Vercel Cron (`vercel.json`) or external cron service (e.g., cron-job.org) to call daily

**Effort:** Small

### 11.4 — Debug console.log cleanup

**Why:** Billing webhook route (`lib/asaas/webhook.ts`) and proration calculation have debug logs that shouldn't be in production.

**Scope:** Find and remove all `console.log` statements in billing-related files.
**Effort:** Tiny

---

## Phase 12 — Communications & Notifications

**Goal:** Enable platform-to-tenant and system-to-tenant communication channels.
**Branch:** `feature-communications`
**Priority:** High
**Needs Vercel:** No

### 12.1 — Resend integration (email infrastructure)

**Why:** Foundation for lead notifications, newsletters, and transactional emails. Resend has generous free tier (100 emails/day) and great Next.js DX.

**Scope:**
1. Install `resend` package
2. Create `lib/resend/client.ts` — Resend client with API key
3. Create `lib/resend/templates/` — React Email templates:
   - `new-lead.tsx` — lead notification email for tenants
   - `newsletter.tsx` — admin broadcast template
   - `welcome.tsx` — welcome email after signup
   - `trial-expiring.tsx` — trial expiration warning
4. Add env vars: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`

**Dependency:** `resend`, `@react-email/components`
**Effort:** Small

### 12.2 — Lead notifications

**Why:** Core business value — tenants miss leads if they're not checking the dashboard. A dealership that responds in 5 minutes converts 10x better than one that responds in 1 hour.

**Scope:**
1. After `submitLead` server action succeeds, send email to tenant via Resend
2. Email contains: lead name, phone, vehicle of interest, WhatsApp deep link to respond
3. Respect tenant preferences (future: opt-out toggle in settings)
4. Consider WhatsApp notification via Twilio/Z-API as a future upgrade

**Effort:** Small (depends on 12.1)

### 12.3 — Admin newsletters & notifications via Resend

**Why:** Platform owner needs to communicate with tenants — feature announcements, billing reminders, onboarding nudges, promotions.

**Scope:**
1. New admin page: `app/platform/admin/newsletters/page.tsx`
   - Compose form: subject, body (rich text or Markdown), audience filter (all / by plan / by status / specific tenants)
   - Preview before send
   - Send via Resend broadcast
2. New admin page: `app/platform/admin/newsletters/history/page.tsx`
   - Sent newsletters log with date, subject, recipient count
3. Server actions: `sendNewsletter`, `getNewsletterHistory`
4. Schema: `newsletters` table (id, subject, body, audience, sentAt, recipientCount)

**Effort:** Medium

### 12.4 — Transactional emails

**Why:** Key lifecycle moments should trigger automatic emails.

**Scope:**
1. **Welcome email** — after signup completes (onboarding step 6)
2. **Trial expiring** — 2 days before trial ends (via cron or webhook)
3. **Payment confirmed** — after Asaas webhook `PAYMENT_CONFIRMED`
4. **Plan changed** — confirmation of upgrade/downgrade

**Effort:** Small (depends on 12.1, templates already exist)

---

## Phase 13 — Portal Integration & AI

**Goal:** Expand distribution channels and improve AI content capabilities.
**Branch:** `feature-portals-ai`
**Priority:** High
**Needs Vercel:** No

### 13.1 — XML Vehicle Feed

**Why:** Enables tenants to list their inventory on OLX, Webmotors, iCarros, and other Brazilian vehicle portals — significant distribution channel at zero cost.

**Scope:**
1. Create `app/api/feed/[slug]/route.ts` — public GET endpoint
2. Returns XML with all `available` vehicles for that tenant
3. Standard Brazilian portal format (id, title, brand, model, year, price, photos, url)
4. `Content-Type: application/xml`, `Cache-Control: public, max-age=3600`
5. No authentication required (public endpoint)
6. Initially open to all plans; can restrict to Turbo later via entitlements

**Effort:** Small

### 13.2 — AI post text generation via LLM

**Why:** Current post template uses simple variable substitution (`{marca}`, `{modelo}`). LLM-generated posts would be more engaging and varied — social media ready, not just descriptions.

**Scope:**
1. New server action: `generatePostText(vehicleId)` — calls OpenAI with a social-media-focused prompt
2. Costs 1 AI credit (same as description)
3. UI: add "Gerar texto IA" button next to existing template-based post on vehicle detail page
4. Prompt: short, punchy, emoji-friendly, platform-aware (Instagram vs OLX vs WhatsApp)

**Effort:** Small

### 13.3 — Credit consumption charts

**Why:** Gives tenants visibility into their credit usage patterns. Helps them decide whether to upgrade or buy top-ups.

**Scope:**
1. Add charts to `/credits` page: credits used per day/week (last 30 days)
2. Breakdown by operation type (ai_description, ai_post)
3. Simple bar chart — use a lightweight library (e.g., recharts or raw SVG)

**Effort:** Small

---

## Phase 14 — UX & CRM Polish

**Goal:** Quality-of-life improvements for the dashboard experience.
**Branch:** `feature-ux-polish`
**Priority:** Medium
**Needs Vercel:** No

### 14.1 — Photo ordering & cover photo selection

**Why:** The order photos appear on the storefront matters. First photo = thumbnail everywhere (listings, QR codes, social shares, XML feed). Currently photos are in upload order with no way to rearrange.

**Scope:**
1. Drag-to-reorder in StepPhotos and vehicle edit page
2. First photo in array = cover photo (used for og:image, XML feed, vehicle cards)
3. Use a lightweight DnD library (e.g., `@dnd-kit/core`) or native HTML drag
4. Update `vehicles.photos` JSONB array order on save

**Effort:** Small

### 14.2 — Lead notes & assignment

**Why:** CRM depth — lets tenants add context to leads and (future) assign to salespeople. Low priority because most tenants are solo operators.

**Scope:**
1. Add `notes` text column to `leads` table
2. Add `assignedTo` text column (free text for now, no user FK)
3. Notes input on lead detail/edit in dashboard
4. Migration

**Effort:** Small

### 14.3 — Top-up credit purchase flow

**Why:** Tenants who run out of credits mid-month need a way to buy more without upgrading their plan.

**Scope:**
1. UI: "Comprar créditos" button on `/credits` page
2. Predefined packages (e.g., 10 credits = R$X, 25 = R$Y)
3. Create Asaas one-time payment → on confirmation webhook, add topup credits + ledger entry
4. Entitlement: available on Start and Turbo only

**Effort:** Medium (depends on Asaas one-time payment flow)

---

## Phase 15 — Custom Domains (**NEEDS VERCEL**)

**Goal:** Custom domain management via Vercel Domains API.
**Branch:** `feature-domains-xml`
**Priority:** High (but blocked)
**Needs Vercel:** **YES — cannot be built or tested without live Vercel deployment**

**Full plan:** `docs/phase9-plan.md` (originally Phase 9)

### 15.1 — Vercel Domains API integration

1. Create `lib/vercel/domains.ts` — add/remove/verify domain via Vercel API
2. Update `settings/domains-actions.ts` — wire Vercel API into existing add/remove flow
3. Env vars: `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID`

### 15.2 — DNS instructions & verification UI

1. Show real DNS records from Vercel (A/CNAME/TXT)
2. "Verificar agora" button with polling
3. Status indicators: pending (yellow), active (green), misconfigured (red)

### 15.3 — Entitlement gate

1. Turbo: domain included
2. Start: available as addon (R$29,90/month)
3. Test-drive: locked with upsell message

### 15.4 — Middleware custom domain resolution

1. Resolve custom domains by querying `tenant_domains` table
2. In-memory cache with 5-minute TTL for performance
3. Rewrite to `/s/{tenant.slug}` + storefront cookies

### 15.5 — Graceful downgrade

1. Don't delete domain immediately on plan downgrade
2. Mark as `disabled`, show warning, grace period
3. After grace period, middleware stops resolving

**Effort:** Large

---

## Backlog (deferred indefinitely)

Items explicitly deferred as premature or unnecessary for current stage.

| Item | Reason | Revisit when |
|------|--------|-------------|
| Admin impersonation (login as tenant) | Security complexity, admin can view storefront via link | Multiple support requests require it |
| Plan & pricing management in DB | Constants in code are simpler, admin can request changes | 10+ plan configurations or frequent pricing experiments |
| Feature flags / system config | No need — feature surface is small enough to manage in code | 20+ tenants with different feature needs |
| Reserved slugs management in DB | Hardcoded array in middleware works fine | Need to update reserved list frequently without deploys |
| ~~Central de ajuda (CMS)~~ | ~~Moved to Phase 11.1~~ — MDX-first, no CMS needed for launch | — |
| Prompt versioning / A/B testing | Current Prompt V3 is working well | Need data-driven prompt optimization |
| Enterprise plan | No market demand yet | Large dealership groups show interest |
| Referral program | Premature growth hack | Post product-market fit |
| Coupon / promotion engine | Not core to the product | Sales team requests it |

---

## Remaining technical debt

| # | Item | Phase to resolve |
|---|------|-----------------|
| 5 | Local photo uploads | Phase 11.1 |
| 7 | Photo ordering/cover | Phase 14.1 |
| 10 | Lead notifications | Phase 12.2 |
| 13 | Debug console.logs in billing | Phase 11.3 |

---

## Execution order summary

```
Phase 11  Production Readiness     ← DO FIRST (launch blocker)
  ├── 11.1  Central de Ajuda (Help Center)
  ├── 11.2  R2 photo storage
  ├── 11.3  Credit renewal cron
  └── 11.4  Debug log cleanup

Phase 12  Communications           ← HIGH VALUE (tenant engagement)
  ├── 12.1  Resend integration
  ├── 12.2  Lead notifications
  ├── 12.3  Admin newsletters
  └── 12.4  Transactional emails

Phase 13  Portals & AI             ← HIGH VALUE (distribution + content)
  ├── 13.1  XML vehicle feed
  ├── 13.2  AI post generation
  └── 13.3  Credit charts

Phase 14  UX & CRM Polish          ← MEDIUM VALUE (quality of life)
  ├── 14.1  Photo ordering
  ├── 14.2  Lead notes
  └── 14.3  Top-up purchases

── DEPLOY TO VERCEL ──

Phase 15  Custom Domains            ← NEEDS VERCEL
  ├── 15.1  Vercel Domains API
  ├── 15.2  DNS UI
  ├── 15.3  Entitlement gate
  ├── 15.4  Middleware resolution
  └── 15.5  Graceful downgrade
```
