import { PutObjectCommand } from '@aws-sdk/client-s3'
import { r2, R2_BUCKET, R2_PUBLIC_URL } from './client'

function buildPublicR2Url(key: string): string {
  const baseUrl = R2_PUBLIC_URL?.replace(/\/+$/, '')

  if (!baseUrl) {
    throw new Error('R2_PUBLIC_URL is not configured')
  }

  return `${baseUrl}/${key.replace(/^\/+/, '')}`
}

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
  return buildPublicR2Url(key)
}
