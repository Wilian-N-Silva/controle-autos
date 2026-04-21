import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq } from 'drizzle-orm'
import ProfileClient from './profile-client'

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect('/login')
  }

  const userTenants = await db
    .select({
      id: tenants.id,
      slug: tenants.slug,
      businessName: tenants.businessName,
      logoUrl: tenants.logoUrl,
      planTier: tenants.planTier,
    })
    .from(tenants)
    .where(eq(tenants.ownerId, session.user.id))

  return (
    <ProfileClient
      user={{
        name: session.user.name ?? '',
        email: session.user.email ?? '',
        image: session.user.image ?? null,
      }}
      stores={userTenants}
    />
  )
}
