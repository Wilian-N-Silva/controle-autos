import type { NextConfig } from 'next'

type RemotePattern = {
  protocol: 'http' | 'https'
  hostname: string
  port?: string
  pathname?: string
}

const imageRemotePatterns: RemotePattern[] = [
  {
    protocol: 'https',
    hostname: 'placehold.co',
    port: '',
    pathname: '/*',
  },
  {
    protocol: 'https',
    hostname: '*.r2.dev',
    pathname: '/**',
  },
  {
    protocol: 'https',
    hostname: '*.r2.cloudflarestorage.com',
    pathname: '/**',
  },
  {
    protocol: 'https',
    hostname: 'cdn.controle.autos',
    pathname: '/**',
  },
]

function addR2PublicUrlPattern() {
  const publicUrl = process.env.R2_PUBLIC_URL?.trim()
  if (!publicUrl) return

  try {
    const parsed = new URL(publicUrl)
    const protocol = parsed.protocol.replace(/:$/, '')

    if (protocol !== 'http' && protocol !== 'https') return

    imageRemotePatterns.push({
      protocol,
      hostname: parsed.hostname,
      port: parsed.port,
      pathname: '/**',
    })
  } catch {
    // Invalid env values are reported by the upload/profile validation paths.
  }
}

addR2PublicUrlPattern()

const nextConfig: NextConfig = {
  images: {
    remotePatterns: imageRemotePatterns,
  },
}

export default nextConfig
