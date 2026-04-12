import sharp from 'sharp'

const MAX_LOGO_WIDTH = 1600
const LOGO_QUALITY = 90

/**
 * Convert uploaded SVG logos to a safe raster format so the app never serves
 * raw active SVG content back to the browser.
 */
export async function sanitizeLogoSvg(
  buffer: Buffer,
): Promise<{ buffer: Buffer; contentType: string; ext: string }> {
  const rasterized = await sharp(buffer, { density: 300 })
    .resize({ width: MAX_LOGO_WIDTH, withoutEnlargement: true })
    .webp({ quality: LOGO_QUALITY })
    .toBuffer()

  return {
    buffer: rasterized,
    contentType: 'image/webp',
    ext: 'webp',
  }
}
