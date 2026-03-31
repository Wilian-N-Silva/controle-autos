import { existsSync } from 'fs'
import { writeFile } from 'fs/promises'
import path from 'path'

const LOGOS_DIR = path.join(process.cwd(), 'public', 'logos')

/**
 * Downloads a brand logo from the API and caches it in /public/logos/.
 * Returns the local path (e.g. "/logos/vw.png") if successful,
 * or the original URL as fallback.
 */
export async function cacheBrandLogo(remoteUrl: string): Promise<string> {
  const filename = remoteUrl.split('/').pop()
  if (!filename) return remoteUrl

  const localPath = path.join(LOGOS_DIR, filename)
  const publicPath = `/logos/${filename}`

  // Already cached
  if (existsSync(localPath)) return publicPath

  try {
    const res = await fetch(remoteUrl)
    if (!res.ok) return remoteUrl

    const buffer = Buffer.from(await res.arrayBuffer())
    await writeFile(localPath, buffer)
    return publicPath
  } catch {
    return remoteUrl
  }
}
