# Security Review Report

Reviewed against the requests in `docs/controle-autos-short-prd-fixes-auth-cleanup.md`, with focus on auth, tenant isolation, public/private boundaries, secrets, uploads, and unsafe defaults.

## Findings

### 1. High: public lead submission trusts caller-supplied tenant and vehicle IDs

- `app/s/[slug]/lead-actions.ts:23-30` accepts `tenantId` and `vehicleId` directly from the client.
- `app/s/[slug]/lead-actions.ts:47-61` inserts the lead with that raw `tenantId`.
- `app/s/[slug]/lead-actions.ts:95-100` later loads the vehicle title by `vehicles.id` only, without checking that the vehicle belongs to the same tenant.
- `db/schema/leads.ts:15-20` only enforces independent foreign keys for `tenantId` and `vehicleId`; there is no tenant/vehicle pairing constraint.

Impact:
- Anyone who can invoke the public server action can submit leads to another tenant if they know or can scrape a tenant UUID.
- An attacker can pair `tenantId` from store A with `vehicleId` from store B, causing cross-tenant data leakage in notifications and corrupt CRM data.
- There is no anti-automation control here, so this is also an easy spam path.

Recommended fix:
- Resolve the tenant on the server from the current slug/host instead of trusting a client-supplied `tenantId`.
- If `vehicleId` is present, verify it belongs to the resolved tenant and is publicly visible before inserting.
- Add rate limiting and bot protection on the lead path.

### 2. Medium: public analytics actions allow cross-tenant event poisoning

- `app/s/[slug]/track-actions.ts:5-26` accepts raw `tenantId` and `vehicleId` from the client and forwards them unchanged.
- `lib/analytics/track.ts:29-43` inserts those values directly.
- `db/schema/analytics-events.ts:16-20` has the same issue as leads: separate foreign keys, but no guarantee that `vehicleId` belongs to `tenantId`.

Impact:
- A caller can poison another tenant's analytics.
- A caller can attach another tenant's vehicle ID to events, producing cross-tenant data corruption and misleading reports.

Recommended fix:
- Bind analytics writes to the resolved storefront tenant on the server.
- Reject vehicle IDs that do not belong to that tenant.
- Add basic rate limiting on public tracking actions if they remain server actions.

### 3. Medium: logo caching can be abused for SSRF and unsafe file writes

- `app/platform/(dashboard)/vehicles/actions-plate.ts:49-52` passes `responseData.logo` from an external API into the cache helper.
- `lib/cache-brand-logo.ts:12-27` fetches that URL directly and writes it to disk under a filename derived from the remote URL, without host allowlisting or filename normalization.

Impact:
- If the upstream API is compromised, misconfigured, or attacker-influenced, the app can be turned into an SSRF client.
- The derived filename is not sanitized before `path.join(...)`; on Windows, backslash-containing names can become path traversal inputs.
- The helper writes untrusted bytes straight into `public/logos`, making the output immediately web-accessible.

Recommended fix:
- Allowlist the expected logo host(s) before fetching.
- Parse the URL safely and normalize the filename to a strict safe character set.
- Prefer re-encoding image content instead of writing arbitrary bytes as-is.

### 4. Medium: the custom-domain resolve endpoint is public despite being marked internal-only

- `app/api/domains/resolve/route.ts:6-10` says the route is "Not meant for public use".
- `app/api/domains/resolve/route.ts:17-39` exposes active custom-domain to tenant-slug resolution with no authentication and public cache headers.

Impact:
- Anyone can enumerate which custom domains are active and map them to tenant slugs.
- This is an avoidable information disclosure surface, especially in a multi-tenant app.

Recommended fix:
- Remove the public route and resolve domains directly in middleware via shared server code, or gate the route with an internal secret/header.
- If it must stay public, return less information and remove public caching.

### 5. Medium: missing baseline security headers

- `next.config.ts:3-24` only configures image hosts.
- `middleware.ts:122-254` does not add response security headers either.

Impact:
- There is no visible `Content-Security-Policy`, `X-Frame-Options`/`frame-ancestors`, `X-Content-Type-Options`, or `Referrer-Policy`.
- This increases exposure to clickjacking and reduces damage containment if any injection bug appears elsewhere.

Recommended fix:
- Add a baseline header set at the framework edge.
- At minimum: CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and frame protection.

### 6. Low/Medium: newsletter unsubscribe tokens do not expire and fall back to a hardcoded secret

- `lib/newsletter/unsubscribe-token.ts:3` falls back to `BETTER_AUTH_SECRET`, then to the literal string `controle-autos-unsubscribe`.
- `lib/newsletter/unsubscribe-token.ts:5-24` signs only the tenant ID; there is no expiry or rotation data.

Impact:
- Unsubscribe links remain valid indefinitely.
- In a misconfigured environment, token forging becomes trivial because the fallback secret is predictable.

Recommended fix:
- Require a dedicated secret and fail closed when missing.
- Include an expiry timestamp in the signed payload.

## Notes

- I did not find obvious raw SQL injection paths in the files reviewed; the code is mostly using Drizzle query builders.
- Auth flows looked structurally reasonable, but I did not verify Better Auth cookie flags from runtime responses.
- I did not validate database RLS because this repo appears to rely on app-layer access control rather than database policies.
