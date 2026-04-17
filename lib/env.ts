import { z } from 'zod'

const isDev = process.env.NODE_ENV !== 'production'

/**
 * Server-side env vars. In production, secrets and critical URLs are required
 * with no defaults. In dev, safe fallbacks are used so the app boots without
 * a fully populated .env.
 */
const serverSchema = z.object({
  DATABASE_URL: isDev
    ? z.string().default('')
    : z.string().min(1, 'DATABASE_URL is required in production'),

  BETTER_AUTH_URL: isDev
    ? z.string().default('http://localhost:3000')
    : z.string().url('BETTER_AUTH_URL must be a valid URL in production'),

  BETTER_AUTH_SECRET: isDev
    ? z.string().default('dev-secret-not-for-production')
    : z.string().min(16, 'BETTER_AUTH_SECRET must be at least 16 chars in production'),

  RESEND_API_KEY: isDev
    ? z.string().default('re_123')
    : z.string().startsWith('re_', 'RESEND_API_KEY must start with re_'),

  RESEND_FROM_EMAIL: z.string().default('controle.autos <notificacoes@controle.autos>'),

  RESEND_BILLING_FROM_EMAIL: z
    .string()
    .default('controle.autos Financeiro <financeiro@controle.autos>'),

  RESEND_NEWSLETTER_FROM_EMAIL: z
    .string()
    .default('controle.autos <newsletter@controle.autos>'),

  SUPPORT_EMAIL: z.string().default('suporte@controle.autos'),

  BILLING_EMAIL: z.string().default('financeiro@controle.autos'),

  CONTACT_EMAIL: z.string().default('contato@controle.autos'),

  PRIVACY_EMAIL: z.string().default('privacidade@controle.autos'),

  SECURITY_EMAIL: z.string().default('security@controle.autos'),

  CRON_SECRET: isDev
    ? z.string().default('dev-cron-secret')
    : z.string().min(1, 'CRON_SECRET is required in production'),

  ASAAS_WEBHOOK_TOKEN: isDev
    ? z.string().default('')
    : z.string().min(1, 'ASAAS_WEBHOOK_TOKEN is required in production'),

  INTERNAL_DOMAIN_RESOLVE_TOKEN: isDev
    ? z.string().default('')
    : z.string().min(1, 'INTERNAL_DOMAIN_RESOLVE_TOKEN is required in production'),

  NEWSLETTER_UNSUBSCRIBE_SECRET: isDev
    ? z.string().default('')
    : z.string().min(1, 'NEWSLETTER_UNSUBSCRIBE_SECRET is required in production'),

  API_PLACAS_USE_MOCK: z.string().default(isDev ? 'true' : 'false'),
})

const clientSchema = z.object({
  NEXT_PUBLIC_ROOT_DOMAIN: z.string().default('localhost:3000'),
  NEXT_PUBLIC_APP_DOMAIN: z.string().default('app.localhost:3000'),
})

// Since this is used in Next.js, we process cautiously
const _serverEnv =
  typeof window === 'undefined' ? serverSchema.safeParse(process.env) : null

const _clientEnv = clientSchema.safeParse({
  NEXT_PUBLIC_ROOT_DOMAIN: process.env.NEXT_PUBLIC_ROOT_DOMAIN,
  NEXT_PUBLIC_APP_DOMAIN: process.env.NEXT_PUBLIC_APP_DOMAIN,
})

if ((_serverEnv && !_serverEnv.success) || !_clientEnv.success) {
  console.error('Invalid environment variables:',
    _serverEnv && !_serverEnv.success ? _serverEnv.error.flatten().fieldErrors : '',
    !_clientEnv.success ? _clientEnv.error.flatten().fieldErrors : ''
  )
  if (typeof window === 'undefined') {
    throw new Error('Invalid environment variables')
  }
}

export const env = {
  ...(_serverEnv?.success ? _serverEnv.data : {}),
  ...(_clientEnv.success ? _clientEnv.data : {}),
} as z.infer<typeof serverSchema> & z.infer<typeof clientSchema>
