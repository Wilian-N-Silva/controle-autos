import {
  pgTable,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  jsonb,
  timestamp,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenants'
import {
  vehicleStatusEnum,
  vehicleTypeEnum,
  bodyTypeEnum,
  fuelTypeEnum,
  transmissionTypeEnum,
  usageUnitTypeEnum,
} from './enums'

export const vehicles = pgTable('vehicles', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),

  // classification
  type: vehicleTypeEnum('type').notNull(),
  bodyType: bodyTypeEnum('body_type').notNull(),
  status: vehicleStatusEnum('status').notNull().default('available'),
  featured: boolean('featured').notNull().default(false),

  // identity
  brand: text('brand').notNull(),
  model: text('model').notNull(),
  version: text('version').notNull(),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  shortCode: text('short_code').notNull().unique(),

  // external references
  fipeCode: text('fipe_code'),
  fipePriceRegister: numeric('fipe_price_register', {
    precision: 12,
    scale: 2,
  }),
  licensePlate: text('license_plate').notNull(),
  vin: text('vin'),

  // year
  yearManufacture: integer('year_manufacture').notNull(),
  yearModel: integer('year_model').notNull(),

  // specs
  fuelType: fuelTypeEnum('fuel_type').notNull(),
  transmissionType: transmissionTypeEnum('transmission_type').notNull(),
  color: text('color').notNull(),
  armored: boolean('armored').notNull().default(false),

  // usage
  usageUnitType: usageUnitTypeEnum('usage_unit_type').notNull().default('km'),
  usageValue: integer('usage_value').notNull(),

  // pricing
  price: numeric('price', { precision: 12, scale: 2 }).notNull(),
  promotionalPrice: numeric('promotional_price', {
    precision: 12,
    scale: 2,
  }),

  // content
  aiDescription: text('ai_description'),
  options: jsonb('options').default([]),
  details: jsonb('details').default([]),
  photos: jsonb('photos').default([]), // ordered array of URLs

  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const vehiclesRelations = relations(vehicles, ({ one }) => ({
  tenant: one(tenants, {
    fields: [vehicles.tenantId],
    references: [tenants.id],
  }),
}))
