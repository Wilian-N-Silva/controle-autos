import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/*',
      },
      {
        protocol: 'https',
        hostname: 'apiplacas.com.br',
        port: '',
        pathname: '/logos/logosMarcas/*',
      },
    ],
  },
}

export default nextConfig
