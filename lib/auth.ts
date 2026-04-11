import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { nextCookies } from 'better-auth/next-js'
import { db } from '@/db'
import * as authSchema from '@/db/schema/auth-schema'
import { PASSWORD_MIN_LENGTH } from '@/lib/auth/password-validation'

const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
const protocol = rootDomain.includes('localhost') ? 'http' : 'https'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: authSchema,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
  },
  trustedOrigins: [
    `${protocol}://${rootDomain}`,
    `${protocol}://app.${rootDomain}`,
  ],
  advanced: {
    database: {
      generateId: () => crypto.randomUUID(),
    },
  },
  plugins: [nextCookies()],
})
