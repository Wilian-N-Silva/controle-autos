# controle-autos — Overview

> **Navigation aid.** This article shows WHERE things live (routes, models, files). Read actual source files before implementing new features or making changes.

**controle-autos** is a typescript project built with next-app, using drizzle for data persistence.

## Scale

10 API routes · 5 database models · 116 UI components · 82 library files · 5 middleware layers · 29 environment variables

## Subsystems

- **[Payments](./payments.md)** — 1 routes — touches: auth, payment
- **[Route](./route.md)** — 9 routes — touches: auth, db, email, cache, upload

**Database:** drizzle, 5 models — see [database.md](./database.md)

**UI:** 116 components (react) — see [ui.md](./ui.md)

**Libraries:** 82 files — see [libraries.md](./libraries.md)

## High-Impact Files

Changes to these files have the widest blast radius across the codebase:

- `db\schema\tenants.ts` — imported by **11** files
- `lib\resend\client.ts` — imported by **8** files
- `app\platform\(dashboard)\vehicles\actions.ts` — imported by **7** files
- `app\platform\(auth)\onboarding\actions.ts` — imported by **6** files
- `app\platform\(dashboard)\vehicles\[id]\qr\types.ts` — imported by **6** files
- `app\platform\(dashboard)\vehicles\actions-ai.ts` — imported by **5** files

## Required Environment Variables

- `API_PLACAS_ENDPOINT` — `.env.example`
- `API_PLACAS_KEY` — `.env.example`
- `API_PLACAS_LOGO_HOSTS` — `.env.example`
- `API_PLACAS_USE_MOCK` — `.env.example`
- `ASAAS_API_KEY` — `.env.example`
- `ASAAS_SANDBOX` — `.env.example`
- `ASAAS_WEBHOOK_TOKEN` — `.env.example`
- `BETTER_AUTH_SECRET` — `.env.example`
- `BETTER_AUTH_URL` — `.env.example`
- `CRON_SECRET` — `.env.example`
- `DATABASE_URL` — `.env.example`
- `INTERNAL_DOMAIN_RESOLVE_TOKEN` — `.env.example`
- _...17 more_

---
_Back to [index.md](./index.md) · Generated 2026-04-13_