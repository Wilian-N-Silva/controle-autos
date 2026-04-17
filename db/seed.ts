import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { nanoid } from 'nanoid'
import { eq } from 'drizzle-orm'
import { hashPassword } from 'better-auth/crypto'
import * as schema from './schema'

// ---------------------------------------------------------------------------
// Config — change these for your environment
// ---------------------------------------------------------------------------
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@controle.autos'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@2026!'
const ADMIN_NAME = process.env.ADMIN_NAME || 'Admin'
const DEMO_SLUG = 'demo'

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function seed() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    console.error('DATABASE_URL is required')
    process.exit(1)
  }

  const client = postgres(connectionString)
  const db = drizzle(client, { schema })

  console.log('--- seed start ---')

  // 1. Upsert admin user
  let adminUser = await db.query.user.findFirst({
    where: eq(schema.user.email, ADMIN_EMAIL),
  })

  if (!adminUser) {
    const [created] = await db
      .insert(schema.user)
      .values({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        emailVerified: true,
        role: 'admin',
      })
      .returning()
    adminUser = created
    console.log(`Created admin user: ${adminUser.email} (${adminUser.id})`)

    // Create credential account (email+password) using Better Auth's hash
    const hashed = await hashPassword(ADMIN_PASSWORD)
    await db.insert(schema.account).values({
      userId: adminUser.id,
      accountId: adminUser.id,
      providerId: 'credential',
      password: hashed,
    })
    console.log(`Set admin password (change after first login)`)
  } else {
    // Ensure existing user has admin role
    if (adminUser.role !== 'admin') {
      await db
        .update(schema.user)
        .set({ role: 'admin' })
        .where(eq(schema.user.id, adminUser.id))
      console.log(`Promoted ${adminUser.email} to admin`)
    } else {
      console.log(`Admin user already exists: ${adminUser.email}`)
    }
  }

  // 2. Upsert demo tenant
  let demoTenant = await db.query.tenants.findFirst({
    where: eq(schema.tenants.slug, DEMO_SLUG),
  })

  if (!demoTenant) {
    const [created] = await db
      .insert(schema.tenants)
      .values({
        ownerId: adminUser.id,
        slug: DEMO_SLUG,
        businessName: 'AutoCenter Demo',
        documentCnpj: '00000000000100',
        phoneWhatsapp: '11999999999',
        email: ADMIN_EMAIL,
        addressCep: '01001000',
        addressStreet: 'Praca da Se',
        addressNumber: '1',
        addressNeighborhood: 'Se',
        addressCity: 'Sao Paulo',
        addressState: 'SP',
        primaryColor: '#2563eb',
        planTier: 'turbo',
        subscriptionStatus: 'active',
        billingCycle: 'monthly',
        billingOrigin: 'admin_granted',
        aiMonthlyCredits: 50,
        plateSearchesLimit: 60,
        onboardingCompletedAt: new Date(),
        firstVehicleRegistered: true,
        isDemo: true,
      })
      .returning()
    demoTenant = created
    console.log(`Created demo tenant: ${demoTenant.slug} (${demoTenant.id})`)
  } else {
    console.log(`Demo tenant already exists: ${demoTenant.slug}`)
  }

  // 3. Seed sample vehicles (only if tenant has none)
  const existingVehicles = await db.query.vehicles.findMany({
    where: eq(schema.vehicles.tenantId, demoTenant.id),
    columns: { id: true },
    limit: 1,
  })

  if (existingVehicles.length === 0) {
    const sampleVehicles = [
      {
        type: 'car' as const,
        bodyType: 'sedan' as const,
        brand: 'Honda',
        model: 'Civic',
        version: 'EXL 2.0',
        title: 'Honda Civic EXL 2.0 2023',
        slug: 'honda-civic-exl-2-0-2023',
        yearManufacture: 2023,
        yearModel: 2023,
        fuelType: 'flex' as const,
        transmissionType: 'automatic' as const,
        color: 'Preto',
        usageValue: 28000,
        price: '134900.00',
        photos: [
          'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1400&q=80',
        ],
        aiDescription:
          'Honda Civic EXL em excelente estado. Unico dono, revisoes em dia na concessionaria. Interior em couro, teto solar, central multimidia com Apple CarPlay e Android Auto. IPVA pago, pronto para transferencia.',
      },
      {
        type: 'car' as const,
        bodyType: 'suv' as const,
        brand: 'Toyota',
        model: 'Corolla Cross',
        version: 'XRE 2.0',
        title: 'Toyota Corolla Cross XRE 2024',
        slug: 'toyota-corolla-cross-xre-2024',
        yearManufacture: 2024,
        yearModel: 2024,
        fuelType: 'hybrid' as const,
        transmissionType: 'automatic' as const,
        color: 'Branco Perola',
        usageValue: 12000,
        price: '189900.00',
        photos: [
          'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1400&q=80',
        ],
        aiDescription:
          'Corolla Cross hibrido com baixissima quilometragem. Motor flex hibrido com consumo excepcional. Completo de fabrica com sensores de estacionamento, camera de re e assistente de faixa.',
      },
      {
        type: 'car' as const,
        bodyType: 'hatchback' as const,
        brand: 'Volkswagen',
        model: 'Polo',
        version: 'Comfortline 1.0 TSI',
        title: 'VW Polo Comfortline 1.0 TSI 2022',
        slug: 'vw-polo-comfortline-1-0-tsi-2022',
        yearManufacture: 2022,
        yearModel: 2022,
        fuelType: 'flex' as const,
        transmissionType: 'automatic' as const,
        color: 'Cinza Platinum',
        usageValue: 42000,
        price: '84900.00',
        photos: [
          'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1400&q=80',
        ],
        aiDescription:
          'Polo TSI turbo automatico. Carro economico e esportivo. Rodas de liga leve, ar condicionado digital, direcao eletrica e vidros eletricos. Excelente custo-beneficio.',
      },
      {
        type: 'car' as const,
        bodyType: 'pickup' as const,
        brand: 'Fiat',
        model: 'Toro',
        version: 'Freedom 1.3 Turbo',
        title: 'Fiat Toro Freedom 1.3 Turbo 2023',
        slug: 'fiat-toro-freedom-1-3-turbo-2023',
        yearManufacture: 2023,
        yearModel: 2023,
        fuelType: 'flex' as const,
        transmissionType: 'automatic' as const,
        color: 'Vermelho',
        usageValue: 35000,
        price: '119900.00',
        photos: [
          'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1400&q=80',
        ],
        aiDescription:
          'Toro Freedom turbo flex com cambio automatico CVT de 7 marchas. Cacamba com capacidade de 937 litros, ideal para trabalho e lazer. Multimidia de 7 polegadas com conexao sem fio.',
      },
      {
        type: 'car' as const,
        bodyType: 'sedan' as const,
        brand: 'Hyundai',
        model: 'HB20S',
        version: 'Evolution 1.0',
        title: 'Hyundai HB20S Evolution 2021',
        slug: 'hyundai-hb20s-evolution-2021',
        yearManufacture: 2021,
        yearModel: 2021,
        fuelType: 'flex' as const,
        transmissionType: 'manual' as const,
        color: 'Prata',
        usageValue: 55000,
        price: '68900.00',
        status: 'reserved' as const,
        photos: [
          'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1400&q=80',
        ],
        aiDescription:
          'HB20S sedan com porta-malas de 475 litros. Carro ideal para familia e aplicativo. Ar condicionado, direcao eletrica, vidros e travas eletricas. Pneus novos, revisado.',
      },
    ]

    for (const v of sampleVehicles) {
      await db.insert(schema.vehicles).values({
        tenantId: demoTenant.id,
        shortCode: nanoid(10),
        licensePlate: `DMO${nanoid(4).toUpperCase()}`,
        status: v.status ?? 'available',
        ...v,
      })
    }
    console.log(`Created ${sampleVehicles.length} sample vehicles`)
  } else {
    console.log('Demo tenant already has vehicles, skipping')
  }

  await client.end()
  console.log('--- seed complete ---')
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
