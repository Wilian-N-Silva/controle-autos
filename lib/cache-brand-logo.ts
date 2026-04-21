import { existsSync } from 'fs'
import { writeFile } from 'fs/promises'
import path from 'path'

const LOGOS_DIR = path.join(process.cwd(), 'public', 'logos')
const MAX_LOGO_BYTES = 2 * 1024 * 1024
const ALLOWED_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.svg',
  '.ico',
])

function buildAllowedHosts(): Set<string> {
  const hosts = new Set<string>()

  const apiEndpoint = process.env.API_PLACAS_ENDPOINT
  if (apiEndpoint) {
    try {
      hosts.add(new URL(apiEndpoint).hostname.toLowerCase())
    } catch {}
  }

  const explicitHosts = (process.env.API_PLACAS_LOGO_HOSTS ?? '')
    .split(',')
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean)

  for (const host of explicitHosts) hosts.add(host)

  return hosts
}

function sanitizeFilenameFromUrl(remoteUrl: URL): string | null {
  const base = path.basename(remoteUrl.pathname)
  if (!base) return null

  const ext = path.extname(base).toLowerCase()
  if (!ALLOWED_EXTENSIONS.has(ext)) return null

  const name = path.basename(base, ext).replace(/[^a-zA-Z0-9._-]/g, '-')
  const trimmed = name.slice(0, 80)
  if (!trimmed) return null

  return `${trimmed}${ext}`
}

/**
 * Downloads a brand logo from the API and caches it in /public/logos/.
 * Returns the local path (e.g. "/logos/vw.png") if successful,
 * or the original URL as fallback.
 */
export async function cacheBrandLogo(remoteUrl: string): Promise<string> {
  let parsedUrl: URL
  try {
    parsedUrl = new URL(remoteUrl)
  } catch {
    return remoteUrl
  }

  if (parsedUrl.protocol !== 'https:') return remoteUrl

  const allowedHosts = buildAllowedHosts()
  const remoteHost = parsedUrl.hostname.toLowerCase()
  if (allowedHosts.size === 0 || !allowedHosts.has(remoteHost)) {
    return remoteUrl
  }

  const filename = sanitizeFilenameFromUrl(parsedUrl)
  if (!filename) return remoteUrl

  const localPath = path.join(LOGOS_DIR, filename)
  const resolvedLogosDir = path.resolve(LOGOS_DIR) + path.sep
  const resolvedLocalPath = path.resolve(localPath)
  if (!resolvedLocalPath.startsWith(resolvedLogosDir)) return remoteUrl

  const publicPath = `/logos/${filename}`

  // Already cached
  if (existsSync(localPath)) return publicPath

  try {
    const res = await fetch(parsedUrl.toString())
    if (!res.ok) return remoteUrl

    const finalHost = new URL(res.url).hostname.toLowerCase()
    if (!allowedHosts.has(finalHost)) return remoteUrl

    const contentType = (res.headers.get('content-type') ?? '').toLowerCase()
    if (!contentType.startsWith('image/')) return remoteUrl

    const contentLength = Number(res.headers.get('content-length') ?? '0')
    if (Number.isFinite(contentLength) && contentLength > MAX_LOGO_BYTES) {
      return remoteUrl
    }

    const buffer = Buffer.from(await res.arrayBuffer())
    if (buffer.length > MAX_LOGO_BYTES) return remoteUrl

    await writeFile(localPath, buffer)
    return publicPath
  } catch {
    return remoteUrl
  }
}
