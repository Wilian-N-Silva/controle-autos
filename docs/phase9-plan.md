# Phase 9 — Custom Domains & XML Feed

**Status:** Planned
**Branch:** `feature-domains-xml`
**Date:** 2026-04-06
**Depends on:** Vercel hosting (confirmed), Vercel API token, Phase 8 merged

---

## What already exists

Before starting, these pieces are already built:

| Component | File | Status |
|-----------|------|--------|
| `tenant_domains` table | `db/schema/tenant-domains.ts` | Schema ready (id, tenantId, domain, status, verificationToken, verifiedAt, lastCheckAt) |
| Domains settings UI | `settings/domains-section.tsx` | Basic add/remove UI with DNS instruction card |
| Domains server actions | `settings/domains-actions.ts` | `addDomain`, `removeDomain`, `getDomains` — local DB only, no Vercel API |
| Domain status enum | `db/schema/enums.ts` | `pending`, `active`, `failed`, `disabled` |
| Entitlements | `lib/entitlements/plans.ts` | `hasCustomDomainIncluded` (Turbo), `canBuyCustomDomainAddon` (Start) |
| Pricing | `lib/entitlements/pricing.ts` | `customDomainAddon: 29.9` |
| Middleware | `middleware.ts` | Subdomain routing only — no custom domain resolution |
| Storefront | `app/s/[slug]/` | Full tenant storefront with SEO, gallery, leads, tracking |

---

## What needs to be done

### Part 1 — Vercel Domains API integration

**Goal:** When a tenant adds/removes a domain, call the Vercel API to register/unregister it on the project.

**Env vars needed:**
```
VERCEL_API_TOKEN=...        # Vercel API token (Settings → Tokens)
VERCEL_PROJECT_ID=...       # Project ID (Settings → General)
VERCEL_TEAM_ID=...          # Team/org ID (optional, needed if using Vercel Teams)
```

**New file: `lib/vercel/domains.ts`**

Functions to implement:
1. `addDomainToVercel(domain: string)` — `POST /v10/projects/{projectId}/domains` with body `{ name: domain }`
2. `removeDomainFromVercel(domain: string)` — `DELETE /v9/projects/{projectId}/domains/{domain}`
3. `getDomainConfig(domain: string)` — `GET /v6/domains/{domain}/config` — returns DNS records needed (A/CNAME) and misconfiguration status
4. `getDomainStatus(domain: string)` — `GET /v9/projects/{projectId}/domains/{domain}` — returns `verified`, `misconfigured`, error details

All calls use `Authorization: Bearer ${VERCEL_API_TOKEN}` header. If `VERCEL_TEAM_ID` is set, append `?teamId=${VERCEL_TEAM_ID}` to all URLs.

**Update: `settings/domains-actions.ts`**

- `addDomain`: after DB insert, call `addDomainToVercel(domain)`. If Vercel returns error, rollback DB insert.
- `removeDomain`: call `removeDomainFromVercel(domain)` before or after DB delete.
- New: `verifyDomain(domainId)` — call `getDomainStatus`, update `tenant_domains.status` to `active` if verified, `failed` if misconfigured. Update `verifiedAt` and `lastCheckAt`.
- New: `getDomainDnsConfig(domain)` — call `getDomainConfig` to get exact DNS records needed, return to UI.

### Part 2 — DNS instructions & verification UI

**Update: `settings/domains-section.tsx`**

Currently shows a hardcoded CNAME target. Needs to:
1. After adding domain, call `getDomainDnsConfig` to get the real DNS records from Vercel (A record for apex, CNAME for subdomain, TXT for verification)
2. Display the records clearly with copy buttons
3. Add a "Verificar agora" button that calls `verifyDomain`
4. Show real-time status: pending (yellow), verified/active (green), misconfigured (red with details)
5. Auto-poll every 15s while domain is pending (stop when verified or page left)

**DNS instruction display:**
- For apex domain (`lojadoze.com.br`): show A record → `76.76.21.21`
- For subdomain (`www.lojadoze.com.br`): show CNAME → `cname.vercel-dns.com`
- If Vercel requires TXT verification: show TXT record details
- Plain language explanation + "Em caso de duvida, consulte o suporte"

### Part 3 — Entitlement gate on domain actions

**Update: `settings/domains-section.tsx` + `domains-actions.ts`**

Before allowing domain add:
1. Check entitlements: `hasCustomDomainIncluded` (Turbo) or `canBuyCustomDomainAddon` (Start with addon purchased)
2. Test-drive: show lock icon + "Disponivel a partir do plano Start" message
3. Start without addon: show upsell card — "Ativar dominio proprio por R$29,90/mes" (link to billing/upgrade)
4. Start with addon or Turbo: allow add

**Graceful downgrade:**
- If tenant downgrades from Turbo → Start (without addon), don't delete the domain immediately
- Mark domain as `pending_removal` in DB (new status value or use `disabled`)
- Show warning banner in settings: "Seu dominio sera desativado em X dias. Faca upgrade para manter."
- After grace period (30 days), middleware stops resolving the custom domain → falls back to subdomain

### Part 4 — Middleware: custom domain resolution

**Update: `middleware.ts`**

Current flow: `extractSubdomain()` → if subdomain found, rewrite to `/s/{slug}`.

New flow (add before subdomain check):
```
1. Is it a known platform domain? (controle.autos, app.controle.autos, etc.) → existing logic
2. Is it a custom domain? → query tenant_domains WHERE domain = host AND status = 'active'
   → If found: rewrite to /s/{tenant.slug} + attach storefront cookies
   → If not found: fall through to existing subdomain logic
```

**Performance concern:** DB query on every request is too slow. Solution:

- **In-memory cache** (`Map<string, { slug: string; expiresAt: number }>`) with 5-minute TTL
- Cache miss → DB query → populate cache
- Cache invalidation: when domain status changes in `domains-actions.ts`, call a `invalidateDomainCache(domain)` function
- This runs in the same Node.js process (works fine for single-instance Vercel serverless)

**Alternative (if latency is an issue):** Vercel Edge Config or KV store. Start with in-memory, migrate if needed.

### Part 5 — XML vehicle feed

**Goal:** Public XML endpoint for integrating with vehicle portals (OLX, Webmotors, iCarros).

**New file: `app/api/feed/[slug]/route.ts`**

- `GET /api/feed/{tenant-slug}` → returns XML with all `available` vehicles for that tenant
- Content-Type: `application/xml`
- No authentication required (public endpoint)
- Cache: `Cache-Control: public, max-age=3600` (1 hour)

**XML structure** (standard Brazilian vehicle portal format):
```xml
<?xml version="1.0" encoding="UTF-8"?>
<vehicles>
  <vehicle>
    <id>uuid</id>
    <title>Honda Civic EXL 2024</title>
    <brand>Honda</brand>
    <model>Civic</model>
    <version>EXL</version>
    <year_manufacture>2024</year_manufacture>
    <year_model>2024</year_model>
    <price>209990.00</price>
    <color>Branco</color>
    <fuel>Flex</fuel>
    <transmission>Automático</transmission>
    <mileage>12000</mileage>
    <armored>false</armored>
    <description>AI-generated description</description>
    <photos>
      <photo>https://domain/uploads/slug/photo1.jpg</photo>
      <photo>https://domain/uploads/slug/photo2.jpg</photo>
    </photos>
    <url>https://slug.controle.autos/veiculo/honda-civic-2024-abc123</url>
  </vehicle>
</vehicles>
```

**Entitlement:** Initially available to all plans (generates SEO value). Can be restricted to Turbo later via entitlements (`hasPortalIntegration`).

### Part 6 — Schema migration (if needed)

**Possible changes to `tenant_domains`:**
- Add `vercelDomainId` text column — store Vercel's domain ID for API calls
- Add `dnsRecords` JSONB column — cache the DNS records returned by Vercel (so we don't call the API every time the settings page loads)
- No new tables needed

**Generate migration** after schema changes.

---

## Implementation order

| Step | What | Estimate |
|------|------|----------|
| 1 | Create `lib/vercel/domains.ts` (API wrapper) | Small |
| 2 | Update `domains-actions.ts` (wire Vercel API into add/remove/verify) | Medium |
| 3 | Update `domains-section.tsx` (real DNS records, verify button, polling, entitlement gate) | Medium |
| 4 | Update `middleware.ts` (custom domain resolution with cache) | Medium |
| 5 | Create `app/api/feed/[slug]/route.ts` (XML feed) | Small |
| 6 | Schema migration if needed | Small |
| 7 | Test full flow: add domain → DNS instructions → verify → resolve in middleware | Testing |

---

## What I need from you

1. **Vercel API Token** — create at vercel.com/account/tokens (scope: project-level is enough)
2. **Vercel Project ID** — from project Settings → General → "Project ID"
3. **Vercel Team ID** — from team Settings → General (only if using Vercel Teams, otherwise skip)
4. Add these to `.env`:
   ```
   VERCEL_API_TOKEN=your_token_here
   VERCEL_PROJECT_ID=your_project_id
   VERCEL_TEAM_ID=your_team_id       # optional
   ```
5. **Confirm:** Is the project already deployed to Vercel? (needed to test domain verification)
6. **Confirm:** Should XML feed be open to all plans or Turbo-only?

---

## Out of scope (Phase 9)

- Domain purchase through the platform
- Automatic DNS configuration (depends on tenant's registrar)
- Multiple domains per tenant (1 domain = MVP)
- www ↔ apex redirect (Vercel handles this)
- Wildcard SSL (Vercel handles this)
- Custom domain addon billing integration with Asaas (can be Phase 10 or manual for now)
