'use server'

import { refresh, revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

import { createClient } from '@/lib/supabase/server'

export async function login(formData: FormData) {
  const supabase = await createClient()

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { data: authData, error } = await supabase.auth.signInWithPassword(data)

  if (error || !authData?.session) {
    // handle error or missing session
    redirect('/error')
  }

  // Prefer host passed from the client (hidden input). headers() may not be available in all server-action runtimes.
  revalidatePath('/platform')
  redirect('/login')
  // NextResponse.redirect(new URL('/', request.url))
}
