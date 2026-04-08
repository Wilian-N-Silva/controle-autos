import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { nanoid } from 'nanoid'
import { uploadToR2 } from '@/lib/r2/upload'
import { optimizeImage } from '@/lib/images/optimize'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 5 * 1024 * 1024 // 5MB

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  })

  if (!session?.user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const formData = await request.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: 'Invalid file type. Accepted: JPEG, PNG, WebP' },
      { status: 400 },
    )
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: 'File too large. Maximum: 5MB' },
      { status: 400 },
    )
  }

  const raw = Buffer.from(await file.arrayBuffer())
  const optimized = await optimizeImage(raw)

  const filename = `${nanoid(12)}.${optimized.ext}`
  const key = `profile/${session.user.id}/${filename}`

  const url = await uploadToR2(key, optimized.buffer, optimized.contentType)

  return NextResponse.json({ url })
}
