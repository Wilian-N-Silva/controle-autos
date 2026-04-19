# Config

## Environment Variables

- `ADMIN_EMAIL` **required** — .env.example
- `ADMIN_NAME` **required** — .env.example
- `ADMIN_PASSWORD` **required** — .env.example
- `API_PLACAS_ENDPOINT` **required** — .env.example
- `API_PLACAS_KEY` **required** — .env.example
- `API_PLACAS_LOGO_HOSTS` **required** — .env.example
- `API_PLACAS_USE_MOCK` (has default) — .env.example
- `ASAAS_API_KEY` **required** — .env.example
- `ASAAS_SANDBOX` (has default) — .env.example
- `ASAAS_WEBHOOK_TOKEN` **required** — .env.example
- `BETTER_AUTH_SECRET` **required** — .env.example
- `BETTER_AUTH_URL` (has default) — .env.example
- `BILLING_EMAIL` (has default) — .env.example
- `CI` **required** — playwright.config.ts
- `CONTACT_EMAIL` (has default) — .env.example
- `CRON_SECRET` **required** — .env.example
- `DATABASE_URL` (has default) — .env.example
- `EMAIL_BRAND_LOGO_KEY` (has default) — .env
- `EMAIL_PREVIEW_DIR` **required** — scripts\render-email-previews.tsx
- `INTERNAL_DOMAIN_RESOLVE_TOKEN` **required** — .env.example
- `NEWSLETTER_UNSUBSCRIBE_SECRET` **required** — .env.example
- `NEXT_PUBLIC_APP_DOMAIN` (has default) — .env.example
- `NEXT_PUBLIC_APP_URL` (has default) — .env.example
- `NEXT_PUBLIC_GA4_MEASUREMENT_ID` **required** — .env.example
- `NEXT_PUBLIC_GTM_ID` **required** — .env.example
- `NEXT_PUBLIC_META_PIXEL_ID` **required** — .env.example
- `NEXT_PUBLIC_ROOT_DOMAIN` (has default) — .env.example
- `NEXT_PUBLIC_SHORT_DOMAIN` **required** — .env.example
- `NODE_ENV` **required** — lib\env.ts
- `OPENAI_API_KEY` (has default) — .env
- `PLAYWRIGHT_BASE_URL` **required** — .env.example
- `PLAYWRIGHT_SKIP_WEBSERVER` **required** — .env.example
- `PRIVACY_EMAIL` (has default) — .env.example
- `R2_ACCESS_KEY_ID` **required** — .env.example
- `R2_ACCOUNT_ID` **required** — .env.example
- `R2_BUCKET_NAME` **required** — .env.example
- `R2_PUBLIC_URL` **required** — .env.example
- `R2_SECRET_ACCESS_KEY` **required** — .env.example
- `RESEND_API_KEY` **required** — .env.example
- `RESEND_BILLING_FROM_EMAIL` (has default) — .env.example
- `RESEND_FROM_EMAIL` (has default) — .env.example
- `RESEND_NEWSLETTER_FROM_EMAIL` (has default) — .env.example
- `SECURITY_EMAIL` (has default) — .env.example
- `SUPPORT_EMAIL` (has default) — .env.example
- `VERCEL_API_TOKEN` **required** — .env.example
- `VERCEL_PROJECT_ID` **required** — .env.example
- `VERCEL_TEAM_ID` **required** — .env.example

## Config Files

- `.env.example`
- `drizzle.config.ts`
- `next.config.ts`
- `tsconfig.json`

## Key Dependencies

- better-auth: ^1.5.6
- drizzle-orm: ^0.45.2
- next: ^16.2.3
- openai: ^6.33.0
- react: ^19.2.5
- resend: ^6.10.0
- zod: ^4.3.6
