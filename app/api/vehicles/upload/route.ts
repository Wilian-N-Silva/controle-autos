import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { uploadToR2 } from '@/lib/r2/upload'
import { optimizeImage } from '@/lib/images/optimize'
import { sanitizeLogoSvg } from '@/lib/images/sanitize-logo-svg'

const GENERAL_ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/x-icon']
const OPTIMIZABLE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 5 * 1024 * 1024 // 5MB

type UploadKind = 'photo' | 'logo' | 'favicon'
const ALLOWED_KINDS: UploadKind[] = ['photo', 'logo', 'favicon']

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  })

  if (!session?.user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.ownerId, session.user.id),
  })

  if (!tenant) {
    return NextResponse.json({ error: 'Tenant not found' }, { status: 403 })
  }

  const formData = await request.formData()
  const file = formData.get('file') as File | null
  const requestedKind = formData.get('kind')
  const kind: UploadKind =
    typeof requestedKind === 'string' && ALLOWED_KINDS.includes(requestedKind as UploadKind)
      ? (requestedKind as UploadKind)
      : 'photo'

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  const allowedTypes =
    kind === 'logo'
      ? [...GENERAL_ALLOWED_TYPES, 'image/svg+xml']
      : GENERAL_ALLOWED_TYPES

  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      {
        error:
          kind === 'logo'
            ? 'Invalid file type. Accepted: JPEG, PNG, WebP or sanitized SVG for logos.'
            : 'Invalid file type. Accepted: JPEG, PNG, WebP or ICO.',
      },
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

  let buffer: Buffer
  let contentType: string
  let ext: string

  if (kind === 'logo' && file.type === 'image/svg+xml') {
    const sanitized = await sanitizeLogoSvg(raw)
    buffer = sanitized.buffer
    contentType = sanitized.contentType
    ext = sanitized.ext
  } else if (OPTIMIZABLE_TYPES.includes(file.type)) {
    const optimized = await optimizeImage(raw)
    buffer = optimized.buffer
    contentType = optimized.contentType
    ext = optimized.ext
  } else {
    buffer = raw
    contentType = file.type
    ext = file.name.split('.').pop() || 'bin'
  }

  const filename = `${nanoid(12)}.${ext}`
  const key = `${tenant.slug}/${filename}`

  const url = await uploadToR2(key, buffer, contentType)

  return NextResponse.json({ url })
}
