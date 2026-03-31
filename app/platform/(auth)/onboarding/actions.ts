'use server'

import { db } from '@/db'
import { tenants } from '@/db/schema'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'

const RESERVED_SLUGS = new Set([
  'app',
  'www',
  'api',
  'admin',
  'mail',
  'blog',
  'docs',
  'help',
  'support',
  'status',
  'staging',
  'dev',
])

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

export async function checkSlug(slug: string): Promise<{ available: boolean }> {
  const normalized = slugify(slug)

  if (!normalized || normalized.length < 3) {
    return { available: false }
  }

  if (RESERVED_SLUGS.has(normalized)) {
    return { available: false }
  }

  const existing = await db.query.tenants.findFirst({
    where: eq(tenants.slug, normalized),
    columns: { id: true },
  })

  return { available: !existing }
}

export async function createTenant(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Nao autenticado' }
  }

  // Check if user already has a tenant
  const existingTenant = await db.query.tenants.findFirst({
    where: eq(tenants.ownerId, user.id),
    columns: { id: true },
  })

  if (existingTenant) {
    redirect('/vehicles')
  }

  const businessName = (formData.get('businessName') as string)?.trim()
  const rawSlug = (formData.get('slug') as string)?.trim()
  const phoneWhatsapp = (formData.get('phoneWhatsapp') as string)?.trim()
  const email = (formData.get('email') as string)?.trim()
  const logoUrl = (formData.get('logoUrl') as string)?.trim() || null
  const primaryColor =
    (formData.get('primaryColor') as string)?.trim() || null

  // Address fields (from ViaCEP)
  const addressCep = (formData.get('addressCep') as string)?.trim() || null
  const addressStreet =
    (formData.get('addressStreet') as string)?.trim() || null
  const addressNumber =
    (formData.get('addressNumber') as string)?.trim() || null
  const addressComplement =
    (formData.get('addressComplement') as string)?.trim() || null
  const addressNeighborhood =
    (formData.get('addressNeighborhood') as string)?.trim() || null
  const addressCity =
    (formData.get('addressCity') as string)?.trim() || null
  const addressState =
    (formData.get('addressState') as string)?.trim() || null

  if (!businessName || !rawSlug || !phoneWhatsapp) {
    return { error: 'Preencha os campos obrigatorios' }
  }

  const slug = slugify(rawSlug)

  if (slug.length < 3) {
    return { error: 'Slug deve ter pelo menos 3 caracteres' }
  }

  if (RESERVED_SLUGS.has(slug)) {
    return { error: 'Este endereco nao esta disponivel' }
  }

  // Double-check uniqueness
  const slugTaken = await db.query.tenants.findFirst({
    where: eq(tenants.slug, slug),
    columns: { id: true },
  })

  if (slugTaken) {
    return { error: 'Este endereco ja esta em uso' }
  }

  await db.insert(tenants).values({
    ownerId: user.id,
    slug,
    businessName,
    phoneWhatsapp,
    email: email || user.email || null,
    logoUrl,
    primaryColor,
    addressCep,
    addressStreet,
    addressNumber,
    addressComplement,
    addressNeighborhood,
    addressCity,
    addressState,
  })

  redirect('/vehicles')
}
