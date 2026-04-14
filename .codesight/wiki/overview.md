# controle-autos — Overview

> **Navigation aid.** This article shows WHERE things live (routes, models, files). Read actual source files before implementing new features or making changes.

**controle-autos** is a typescript project built with next-app, using drizzle for data persistence.

## Scale

10 API routes · 6 database models · 117 UI components · 86 library files · 6 middleware layers · 36 environment variables

## Subsystems

- **[Payments](./payments.md)** — 1 routes — touches: auth, payment
- **[Route](./route.md)** — 9 routes — touches: auth, db, email, cache, upload

**Database:** drizzle, 6 models — see [database.md](./database.md)

**UI:** 117 components (react) — see [ui.md](./ui.md)

**Libraries:** 86 files — see [libraries.md](./libraries.md)

## High-Impact Files

Changes to these files have the widest blast radius across the codebase:

- `db\schema\tenants.ts` — imported by **11** files
- `lib\resend\client.ts` — imported by **8** files
- `app\platform\(dashboard)\vehicles\actions.ts` — imported by **7** files
- `app\platform\(auth)\onboarding\actions.ts` — imported by **6** files
- `app\platform\(dashboard)\vehicles\[id]\qr\types.ts` — imported by **6** files
- `app\platform\(dashboard)\vehicles\actions-ai.ts` — imported by **5** files

## Required Environment Variables

- `ADMIN_EMAIL` — `db\seed.ts`
- `ADMIN_NAME` — `db\seed.ts`
- `ADMIN_PASSWORD` — `db\seed.ts`
- `API_PLACAS_LOGO_HOSTS` — `.env.example`
- `CI` — `playwright.config.ts`
- `INTERNAL_DOMAIN_RESOLVE_TOKEN` — `.env.example`
- `NEWSLETTER_UNSUBSCRIBE_SECRET` — `.env.example`
- `NEXT_PUBLIC_APP_URL` — `lib\auth-client.ts`
- `NODE_ENV` — `lib\env.ts`
- `PLAYWRIGHT_BASE_URL` — `playwright.config.ts`
- `PLAYWRIGHT_SKIP_WEBSERVER` — `playwright.config.ts`

---
_Back to [index.md](./index.md) · Generated 2026-04-14_