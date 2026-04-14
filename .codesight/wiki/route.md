# Route

> **Navigation aid.** Route list and file locations extracted via AST. Read the source files listed below before implementing or modifying this subsystem.

The Route subsystem handles **10 routes** and touches: auth, db, email, cache.

## Routes

- `GET` `/api/cron/renew-credits` → out: { error } [auth, db]
  `app/api/cron/renew-credits/route.ts`
- `GET` `/api/cron/trial-expiring` → out: { error } [auth, db, email]
  `app/api/cron/trial-expiring/route.ts`
- `GET` `/api/domains/canonical` → out: { domain } [auth, db, cache]
  `app/api/domains/canonical/route.ts`
- `GET` `/api/domains/resolve` → out: { slug } [auth, db, cache]
  `app/api/domains/resolve/route.ts`
- `GET` `/api/feed/[slug]` params(slug) [db, cache]
  `app/api/feed/[slug]/route.ts`
- `GET` `/api/newsletter/unsubscribe` [auth, db]
  `app/api/newsletter/unsubscribe/route.ts`
- `POST` `/api/profile/upload` → out: { error } [auth, upload]
  `app/api/profile/upload/route.ts`
- `POST` `/api/vehicles/description` → out: { error }
  `app/api/vehicles/description/route.ts`
- `POST` `/api/vehicles/upload` → out: { error } [auth, db, upload]
  `app/api/vehicles/upload/route.ts`
- `GET` `/v/[code]` params(code) [db]
  `app/v/[code]/route.ts`

## Source Files

Read these before implementing or modifying this subsystem:
- `app/api/cron/renew-credits/route.ts`
- `app/api/cron/trial-expiring/route.ts`
- `app/api/domains/canonical/route.ts`
- `app/api/domains/resolve/route.ts`
- `app/api/feed/[slug]/route.ts`
- `app/api/newsletter/unsubscribe/route.ts`
- `app/api/profile/upload/route.ts`
- `app/api/vehicles/description/route.ts`
- `app/api/vehicles/upload/route.ts`
- `app/v/[code]/route.ts`

---
_Back to [overview.md](./overview.md)_