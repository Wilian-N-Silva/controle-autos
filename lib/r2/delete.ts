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

/**
 * Extract the R2 object key from a full R2 public URL.
 * e.g. "https://pub-xxx.r2.dev/my-tenant/abc123.jpg" → "my-tenant/abc123.jpg"
 */
export function extractR2Key(url: string): string | null {
  try {
    const parsed = new URL(url)
    // Remove leading slash
    return parsed.pathname.slice(1) || null
  } catch {
    return null
  }
}
