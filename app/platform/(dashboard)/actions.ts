'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'

export async function signOut() {
  await auth.api.signOut({
    headers: await headers(),
  })

  revalidatePath('/platform')
  redirect('/login')
}
