# controle-autos — Overview

> **Navigation aid.** This article shows WHERE things live (routes, models, files). Read actual source files before implementing new features or making changes.

**controle-autos** is a typescript project built with next-app, using drizzle for data persistence.

## Scale

11 API routes · 6 database models · 144 UI components · 101 library files · 6 middleware layers · 47 environment variables

## Subsystems

- **[Payments](./payments.md)** — 1 routes — touches: auth, payment
- **[Route](./route.md)** — 10 routes — touches: auth, db, email, cache, upload

**Database:** drizzle, 6 models — see [database.md](./database.md)

**UI:** 144 components (react) — see [ui.md](./ui.md)

**Libraries:** 101 files — see [libraries.md](./libraries.md)

## High-Impact Files

Changes to these files have the widest blast radius across the codebase:

- `db\schema\tenants.ts` — imported by **11** files
- `lib\resend\client.ts` — imported by **9** files
- `lib\resend\templates\components.tsx` — imported by **8** files
- `app\platform\(dashboard)\vehicles\actions.ts` — imported by **7** files
- `app\platform\(auth)\onboarding\actions.ts` — imported by **6** files
- `app\platform\(dashboard)\vehicles\[id]\qr\types.ts` — imported by **6** files

## Required Environment Variables

- `ADMIN_EMAIL` — `.env.example`
- `ADMIN_NAME` — `.env.example`
- `ADMIN_PASSWORD` — `.env.example`
- `API_PLACAS_ENDPOINT` — `.env.example`
- `API_PLACAS_KEY` — `.env.example`
- `API_PLACAS_LOGO_HOSTS` — `.env.example`
- `ASAAS_API_KEY` — `.env.example`
- `ASAAS_WEBHOOK_TOKEN` — `.env.example`
- `BETTER_AUTH_SECRET` — `.env.example`
- `CI` — `playwright.config.ts`
- `CRON_SECRET` — `.env.example`
- `EMAIL_PREVIEW_DIR` — `scripts\render-email-previews.tsx`
- _...18 more_

---
_Back to [index.md](./index.md) · Generated 2026-04-19_