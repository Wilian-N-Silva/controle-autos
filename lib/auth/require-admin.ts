import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { user } from '@/db/schema/auth-schema'
import { eq } from 'drizzle-orm'
import { logSecurityEvent } from '@/lib/security/audit'

export async function requireAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect('/login')
  }

  const dbUser = await db
    .select({ role: user.role, twoFactorEnabled: user.twoFactorEnabled })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1)

  if (!dbUser[0] || dbUser[0].role !== 'admin') {
    redirect('/')
  }

  if (!dbUser[0].twoFactorEnabled) {
    await logSecurityEvent('admin_2fa_required', {
      userId: session.user.id,
      email: session.user.email,
    })
    redirect('/settings?section=security&require2fa=1')
  }

  return { userId: session.user.id, email: session.user.email }
}
