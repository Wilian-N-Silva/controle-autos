import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { nanoid } from 'nanoid'
import * as schema from './schema'

async function seed() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    console.error('DATABASE_URL is required')
    process.exit(1)
  }

  const client = postgres(connectionString)
  const db = drizzle(client, { schema })

  console.log('Seeding database...')

  // Promote all existing dev users to admin
  await client`UPDATE "user" SET role = 'admin' WHERE role = 'user'`.catch(() => {
    console.log('No users to promote (table may not exist yet)')
  })

  // Create dev tenant
  const [tenant] = await db
    .insert(schema.tenants)
    .values({
      ownerId: '00000000-0000-0000-0000-000000000000', // placeholder — replace with real Better Auth user id
      slug: 'unidade-demo',
      businessName: 'Unidade Demo Veículos',
      phoneWhatsapp: '11999999999',
      email: 'demo@controle.autos',
      addressCep: '01001000',
      addressStreet: 'Praça da Sé',
      addressNumber: '123',
      addressNeighborhood: 'Sé',
      addressCity: 'São Paulo',
      addressState: 'SP',
      planTier: 'turbo',
      subscriptionStatus: 'active',
      billingCycle: 'monthly',
      aiMonthlyCredits: 50,
      plateSearchesLimit: 60,
      onboardingCompletedAt: new Date(),
      firstVehicleRegistered: true,
    })
    .returning()

  console.log('Created tenant:', tenant.slug)

  // Create sample vehicle
  const [vehicle] = await db
    .insert(schema.vehicles)
    .values({
      tenantId: tenant.id,
      type: 'car',
      bodyType: 'sedan',
      status: 'available',
      brand: 'Honda',
      model: 'Civic',
      version: 'EXL 2.0',
      title: 'Honda Civic EXL 2.0 2020',
      slug: 'honda-civic-exl-2-0-2020',
      shortCode: nanoid(10),
      licensePlate: 'ABC1D23',
      yearManufacture: 2020,
      yearModel: 2020,
      fuelType: 'flex',
      transmissionType: 'automatic',
      color: 'Preto',
      usageValue: 45000,
      price: '98900.00',
    })
    .returning()

  console.log('Created vehicle:', vehicle.title)

  await client.end()
  console.log('Seed complete.')
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
