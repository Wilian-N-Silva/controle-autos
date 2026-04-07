# Photo Storage Migration — Cloudflare R2

**Status:** Planned
**Date:** 2026-04-07
**Priority:** Critical (production blocker — Vercel has ephemeral filesystem)

---

## Why R2

- **Zero egress fees** — vehicle photos are served constantly (storefront, listings, QR links, XML feed). S3/Vercel Blob egress would exceed SaaS revenue per tenant.
- **10 GB free** — enough for development and early production.
- **S3-compatible API** — uses standard `@aws-sdk/client-s3`, no vendor lock-in.
- **Global CDN** — R2 public buckets are served via Cloudflare's edge network automatically.
- **Cost at scale:** 100 tenants x 15 vehicles x 10 photos x 2MB = ~30 GB = $0.45/month storage, $0 egress.

---

## Current state

**Upload route:** `app/api/vehicles/upload/route.ts`
- Accepts `multipart/form-data` with a single `file` field
- Validates type (JPEG, PNG, WebP) and size (max 5MB)
- Saves to `public/uploads/{tenant.slug}/{nanoid}.{ext}` (local filesystem)
- Returns `{ url: "/uploads/{tenant.slug}/{filename}" }`

**Consumers** (3 places call `/api/vehicles/upload`):
1. `vehicles/new/steps/StepPhotos.tsx` — vehicle photo upload (multiple)
2. `onboarding/steps/step-branding.tsx` — logo upload
3. `settings/profile-section.tsx` — logo upload

**Storage in DB:**
- `vehicles.photos` — JSONB array of URL strings (e.g., `["/uploads/slug/abc123.jpg"]`)
- `tenants.logoUrl` — single text URL (e.g., `"/uploads/slug/logo.webp"`)

**Public access:**
- Photos are read by the storefront (`app/s/[slug]/`) and vehicle detail pages
- Currently served as static files from `public/uploads/`

---

## R2 setup (Cloudflare dashboard)

### 1. Create R2 bucket

1. Go to Cloudflare dashboard > R2 Object Storage
2. Create bucket: `controle-autos`
3. Location hint: South America (closest to Brazil)

### 2. Enable public access

1. In bucket settings > Public Access > Enable (via `r2.dev` subdomain or custom domain)
2. Note the public URL: `https://pub-{hash}.r2.dev` or custom domain like `cdn.controle.autos`

### 3. Generate API credentials

1. R2 > Manage R2 API Tokens > Create API Token
2. Permissions: Object Read & Write
3. Scope: bucket `controle-autos` only
4. Copy Access Key ID and Secret Access Key

### 4. Environment variables

```env
# .env / .env.local
R2_ACCOUNT_ID=your_cloudflare_account_id
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
R2_BUCKET_NAME=controle-autos
R2_PUBLIC_URL=https://cdn.controle.autos   # or https://pub-{hash}.r2.dev
```

---

## Implementation plan

### Step 1 — R2 client (`lib/r2/client.ts`)

```typescript
import { S3Client } from '@aws-sdk/client-s3'

export const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
})

export const R2_BUCKET = process.env.R2_BUCKET_NAME!
export const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL!
```

### Step 2 — Upload helper (`lib/r2/upload.ts`)

```typescript
import { PutObjectCommand } from '@aws-sdk/client-s3'
import { r2, R2_BUCKET, R2_PUBLIC_URL } from './client'

export async function uploadToR2(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<string> {
  await r2.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  )
  return `${R2_PUBLIC_URL}/${key}`
}
```

### Step 3 — Delete helper (`lib/r2/delete.ts`)

```typescript
import { DeleteObjectCommand } from '@aws-sdk/client-s3'
import { r2, R2_BUCKET } from './client'

export async function deleteFromR2(key: string): Promise<void> {
  await r2.send(
    new DeleteObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
    }),
  )
}
```

### Step 4 — Update upload route (`app/api/vehicles/upload/route.ts`)

Replace local `writeFile` with R2 upload:

```typescript
// Before (local filesystem):
const uploadDir = path.join(process.cwd(), 'public', 'uploads', tenant.slug)
await mkdir(uploadDir, { recursive: true })
await writeFile(path.join(uploadDir, filename), buffer)
const url = `/uploads/${tenant.slug}/${filename}`

// After (R2):
const key = `${tenant.slug}/${filename}`
const url = await uploadToR2(key, buffer, file.type)
```

Key format: `{tenant.slug}/{nanoid}.{ext}`
- e.g., `unidade-demo/a1b2c3d4e5f6.jpg`

Return value changes from relative path to full URL:
- Before: `/uploads/unidade-demo/abc123.jpg`
- After: `https://cdn.controle.autos/unidade-demo/abc123.jpg`

### Step 5 — Update delete logic

When a vehicle is deleted or a photo is removed, delete from R2:

```typescript
// Extract key from full URL
const key = url.replace(`${R2_PUBLIC_URL}/`, '')
await deleteFromR2(key)
```

Add to:
- `vehicles/actions.ts` — `deleteVehicle` should delete associated photos
- `settings/actions.ts` — logo replacement should delete old logo

### Step 6 — No client-side changes needed

The upload route API contract stays the same (`POST /api/vehicles/upload` → `{ url }`).
The only change is the returned URL format (absolute instead of relative).

Since `<img src>` and Next.js `<Image>` both accept absolute URLs,
StepPhotos, step-branding, and profile-section work without changes.

### Step 7 — Update Next.js config for external images

```typescript
// next.config.ts
images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'cdn.controle.autos', // or pub-{hash}.r2.dev
    },
  ],
}
```

### Step 8 — Update `.env.example`

Add R2 variables to `.env.example` for documentation.

### Step 9 — Migration of existing local photos (optional)

For dev/staging environments with existing local photos:

```bash
# One-time script: upload all files from public/uploads/ to R2
# Then update URLs in DB (vehicles.photos, tenants.logoUrl)
```

Not needed for fresh production deploy (no existing data).

---

## Dependencies

```
@aws-sdk/client-s3  — S3-compatible SDK (works with R2)
```

No other dependencies. The SDK is ~200KB and tree-shakeable.

---

## File key structure

```
controle-autos/              (bucket)
  {tenant-slug}/             (folder per tenant)
    {nanoid12}.jpg           (vehicle photos)
    {nanoid12}.png           (logos, etc.)
```

Simple flat structure per tenant. No subfolders for vehicles — the vehicle-to-photo mapping lives in `vehicles.photos` JSONB array.

---

## Security considerations

- **Auth check preserved** — upload route still requires valid session + tenant ownership
- **File type validation preserved** — JPEG, PNG, WebP only
- **File size limit preserved** — 5MB max
- **R2 API token scoped** — bucket-level only, not account-wide
- **Public read, private write** — R2 bucket is public for reads (via CDN), writes require API credentials server-side only

---

## Rollback plan

If R2 has issues, the only change is in the upload route. Revert `route.ts` to use local `writeFile` again. No DB schema changes involved.

---

## Cost projection

| Scale | Storage | Reads/month | Monthly cost |
|-------|---------|-------------|-------------|
| Dev / early | < 1 GB | < 1M | **Free** |
| 50 tenants | ~15 GB | ~5M | ~$0.22 |
| 200 tenants | ~60 GB | ~20M | ~$0.90 |
| 1000 tenants | ~300 GB | ~100M | ~$4.50 |

Egress: **$0 always** (R2's main advantage).

---

## Files to create/modify

**New files:**
```
lib/r2/client.ts              — R2 S3 client
lib/r2/upload.ts              — upload helper
lib/r2/delete.ts              — delete helper
```

**Modified files:**
```
app/api/vehicles/upload/route.ts   — replace writeFile with R2 upload
next.config.ts                     — add R2 domain to remotePatterns
.env.example                       — add R2 env vars
package.json                       — add @aws-sdk/client-s3
```
