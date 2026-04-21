import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function getTenant() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    throw new Error('Not authenticated')
  }

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.ownerId, session.user.id),
  })

  if (!tenant) {
    throw new Error('Tenant not found')
  }

  return { tenant, userId: session.user.id }
}
