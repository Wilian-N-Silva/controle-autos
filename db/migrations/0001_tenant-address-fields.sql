-- Replace single address text column with structured address fields
ALTER TABLE "tenants" DROP COLUMN IF EXISTS "address";
ALTER TABLE "tenants" ADD COLUMN "address_cep" text;
ALTER TABLE "tenants" ADD COLUMN "address_street" text;
ALTER TABLE "tenants" ADD COLUMN "address_number" text;
ALTER TABLE "tenants" ADD COLUMN "address_complement" text;
ALTER TABLE "tenants" ADD COLUMN "address_neighborhood" text;
ALTER TABLE "tenants" ADD COLUMN "address_city" text;
ALTER TABLE "tenants" ADD COLUMN "address_state" text;
