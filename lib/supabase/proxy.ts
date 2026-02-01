import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  const supabaseResponse = NextResponse.next({
    request,
  })

  // Collect cookies supabase wants to set so middleware can attach them to
  // whatever final NextResponse it returns (redirects/rewrites)
  const cookiesToSet: Array<{ name: string; value: string; options?: any }> = []

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookies) {
          // don't mutate the incoming request cookies (may be immutable in edge runtime)
          cookies.forEach(({ name, value, options }) => {
            cookiesToSet.push({ name, value, options })
            // make sure they're also present on the response we will return
            supabaseResponse.cookies.set(name, value, options)
          })
        },
      },
    },
  )

  // refreshing the auth token
  const { data, error } = await supabase.auth.getUser()

  // DEBUG: log what supabase returned and which cookies it wants to set
  try {
    console.log('updateSession result:', {
      user: data?.user ?? null,
      error: error ?? null,
      cookies: cookiesToSet.map((c) => ({ name: c.name, options: c.options })),
    })
  } catch (e) {
    // ignore logging errors in edge runtime
  }

  return { data, cookies: cookiesToSet, response: supabaseResponse }
}
