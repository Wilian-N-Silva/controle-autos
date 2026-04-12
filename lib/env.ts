import { z } from 'zod'

const serverSchema = z.object({
  DATABASE_URL: z.string().optional().default(''),
  BETTER_AUTH_URL: z.string().optional().default('http://localhost:3000'),
  BETTER_AUTH_SECRET: z.string().optional().default('secret'),
  RESEND_API_KEY: z.string().optional().default('re_123'),
  RESEND_FROM_EMAIL: z.string().optional().default('onboarding@resend.dev'),
  API_PLACAS_USE_MOCK: z.string().optional().default('true'),
})

const clientSchema = z.object({
  NEXT_PUBLIC_ROOT_DOMAIN: z.string().optional().default('localhost:3000'),
  NEXT_PUBLIC_APP_DOMAIN: z.string().optional().default('app.localhost:3000'),
})

// Since this is used in Next.js, we process cautiously
const _serverEnv =
  typeof window === 'undefined' ? serverSchema.safeParse(process.env) : null

const _clientEnv = clientSchema.safeParse({
  NEXT_PUBLIC_ROOT_DOMAIN: process.env.NEXT_PUBLIC_ROOT_DOMAIN,
  NEXT_PUBLIC_APP_DOMAIN: process.env.NEXT_PUBLIC_APP_DOMAIN,
})

if ((_serverEnv && !_serverEnv.success) || !_clientEnv.success) {
  console.error('❌ Invalid environment variables:', 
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
