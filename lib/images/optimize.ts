import sharp from 'sharp'

const MAX_WIDTH = 1920
const QUALITY = 80

/**
 * Optimize an image buffer: resize to max width, convert to WebP, compress.
 * Returns the optimized buffer and content type.
 */
export async function optimizeImage(
  buffer: Buffer,
): Promise<{ buffer: Buffer; contentType: string; ext: string }> {
  const optimized = await sharp(buffer)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toBuffer()

  return { buffer: optimized, contentType: 'image/webp', ext: 'webp' }
}
