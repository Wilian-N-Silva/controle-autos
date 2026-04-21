import type { Metadata } from 'next'
import StorefrontPreviewClient from '@/app/components/storefront/storefront-preview-client'

export const metadata: Metadata = {
  title: 'Preview da vitrine | controle.autos',
  description: 'Preview visual da vitrine sem depender do banco de dados.',
}

type Props = {
  searchParams: Promise<Record<string, string | undefined>>
}

export default async function StorefrontPreviewPage({ searchParams }: Props) {
  const params = await searchParams

  return (
    <StorefrontPreviewClient
      initialColor={params.color}
      initialLogoUrl={params.logo}
      initialBusinessName={params.name}
    />
  )
}
