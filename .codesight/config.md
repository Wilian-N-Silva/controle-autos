# Config

## Environment Variables

- `ADMIN_EMAIL` **required** — db\seed.ts
- `ADMIN_NAME` **required** — db\seed.ts
- `ADMIN_PASSWORD` **required** — db\seed.ts
- `API_PLACAS_ENDPOINT` **required** — .env.example
- `API_PLACAS_KEY` **required** — .env.example
- `API_PLACAS_LOGO_HOSTS` **required** — .env.example
- `API_PLACAS_USE_MOCK` **required** — .env.example
- `ASAAS_API_KEY` **required** — .env.example
- `ASAAS_SANDBOX` **required** — .env.example
- `ASAAS_WEBHOOK_TOKEN` **required** — .env.example
- `BETTER_AUTH_SECRET` **required** — .env.example
- `BETTER_AUTH_URL` **required** — .env.example
- `CI` **required** — playwright.config.ts
- `CRON_SECRET` **required** — .env.example
- `DATABASE_URL` **required** — .env.example
- `INTERNAL_DOMAIN_RESOLVE_TOKEN` **required** — .env.example
- `NEWSLETTER_UNSUBSCRIBE_SECRET` **required** — .env.example
- `NEXT_PUBLIC_APP_DOMAIN` **required** — .env.example
- `NEXT_PUBLIC_APP_URL` **required** — lib\auth-client.ts
- `NEXT_PUBLIC_ROOT_DOMAIN` **required** — .env.example
- `NEXT_PUBLIC_SHORT_DOMAIN` **required** — .env.example
- `NODE_ENV` **required** — lib\env.ts
- `OPENAI_API_KEY` **required** — .env.example
- `PLAYWRIGHT_BASE_URL` **required** — playwright.config.ts
- `PLAYWRIGHT_SKIP_WEBSERVER` **required** — playwright.config.ts
- `R2_ACCESS_KEY_ID` **required** — .env.example
- `R2_ACCOUNT_ID` **required** — .env.example
- `R2_BUCKET_NAME` **required** — .env.example
- `R2_PUBLIC_URL` **required** — .env.example
- `R2_SECRET_ACCESS_KEY` **required** — .env.example
- `RESEND_API_KEY` **required** — .env.example
- `RESEND_FROM_EMAIL` **required** — .env.example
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
- next: 16.1.4
- openai: ^6.33.0
- react: 19.2.3
- resend: ^6.10.0
- zod: ^4.3.6
