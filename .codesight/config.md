# Config

## Environment Variables

- `ADMIN_EMAIL` **required** — .env.example
- `ADMIN_NAME` **required** — .env.example
- `ADMIN_PASSWORD` **required** — .env.example
- `API_PLACAS_ENDPOINT` (has default) — .env.local
- `API_PLACAS_KEY` (has default) — .env.local
- `API_PLACAS_LOGO_HOSTS` **required** — .env.example
- `API_PLACAS_USE_MOCK` (has default) — .env.local
- `ASAAS_API_KEY` (has default) — .env.local
- `ASAAS_SANDBOX` (has default) — .env.local
- `ASAAS_WEBHOOK_TOKEN` (has default) — .env.local
- `BETTER_AUTH_SECRET` (has default) — .env.local
- `BETTER_AUTH_URL` (has default) — .env.local
- `CI` **required** — playwright.config.ts
- `CRON_SECRET` (has default) — .env.local
- `DATABASE_URL` (has default) — .env.local
- `INTERNAL_DOMAIN_RESOLVE_TOKEN` **required** — .env.example
- `NEWSLETTER_UNSUBSCRIBE_SECRET` **required** — .env.example
- `NEXT_PUBLIC_APP_DOMAIN` (has default) — .env.local
- `NEXT_PUBLIC_APP_URL` (has default) — .env.example
- `NEXT_PUBLIC_ROOT_DOMAIN` (has default) — .env.local
- `NEXT_PUBLIC_SHORT_DOMAIN` (has default) — .env.local
- `NODE_ENV` **required** — lib\env.ts
- `OPENAI_API_KEY` (has default) — .env.local
- `PLAYWRIGHT_BASE_URL` **required** — .env.example
- `PLAYWRIGHT_SKIP_WEBSERVER` **required** — .env.example
- `R2_ACCESS_KEY_ID` (has default) — .env.local
- `R2_ACCOUNT_ID` (has default) — .env.local
- `R2_BUCKET_NAME` (has default) — .env.local
- `R2_PUBLIC_URL` (has default) — .env.local
- `R2_SECRET_ACCESS_KEY` (has default) — .env.local
- `RESEND_API_KEY` (has default) — .env.local
- `RESEND_FROM_EMAIL` (has default) — .env.local
- `SUPPORT_EMAIL` (has default) — .env.example
- `VERCEL_API_TOKEN` (has default) — .env.local
- `VERCEL_OIDC_TOKEN` (has default) — .env.local
- `VERCEL_PROJECT_ID` (has default) — .env.local
- `VERCEL_TEAM_ID` (has default) — .env.local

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
