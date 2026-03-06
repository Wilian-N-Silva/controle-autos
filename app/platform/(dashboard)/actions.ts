'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'

export async function handleLookup() {
  const plate = 'CHH6200'
  const headersList = await headers()
  const host = headersList.get('host')
  const protocol = headersList.get('x-forwarded-proto') || 'http'
  const baseUrl = `${protocol}://${host}`
  const response = await fetch(`${baseUrl}/api/vehicles/lookup?plate=${plate}`)
  const data = await response.json()

  console.log(data)
}

export async function signOut() {
  const supabase = await createClient()
  // Check if a user's logged in
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) {
    await supabase.auth.signOut()
  }
  revalidatePath('/platform')
  redirect('/login')
}
