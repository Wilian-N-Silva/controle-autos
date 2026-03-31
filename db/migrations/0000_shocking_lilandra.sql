CREATE TYPE "public"."body_type" AS ENUM('hatchback', 'sedan', 'suv', 'pickup', 'coupe', 'convertible', 'wagon', 'minivan', 'van', 'buggy', 'street', 'scooter', 'sport', 'touring', 'trail', 'custom', 'quad', 'trike', 'moped', 'jetski', 'speedboat', 'boat', 'sailboat', 'truck_light', 'truck_heavy', 'bus', 'machinery', 'other');--> statement-breakpoint
CREATE TYPE "public"."credit_operation_type" AS ENUM('monthly_renewal', 'ai_description', 'ai_post', 'topup_purchase', 'manual_adjustment');--> statement-breakpoint
CREATE TYPE "public"."domain_status" AS ENUM('pending', 'active', 'failed', 'disabled');--> statement-breakpoint
CREATE TYPE "public"."fuel_type" AS ENUM('gasoline', 'ethanol', 'flex', 'diesel', 'electric', 'hybrid', 'gas_ngv');--> statement-breakpoint
CREATE TYPE "public"."lead_status" AS ENUM('new', 'in_progress', 'converted', 'lost');--> statement-breakpoint
CREATE TYPE "public"."plan_tier" AS ENUM('lite', 'elite', 'pro');--> statement-breakpoint
CREATE TYPE "public"."subscription_status" AS ENUM('trialing', 'active', 'past_due', 'canceled');--> statement-breakpoint
CREATE TYPE "public"."transmission_type" AS ENUM('manual', 'automatic', 'automated', 'cvt', 'other');--> statement-breakpoint
CREATE TYPE "public"."usage_unit_type" AS ENUM('km', 'hours');--> statement-breakpoint
CREATE TYPE "public"."vehicle_status" AS ENUM('available', 'reserved', 'sold', 'hidden');--> statement-breakpoint
CREATE TYPE "public"."vehicle_type" AS ENUM('car', 'motorcycle', 'truck', 'nautical', 'machinery');--> statement-breakpoint
CREATE TABLE "tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"business_name" text NOT NULL,
	"document_cnpj" text,
	"phone_whatsapp" text,
	"email" text,
	"address_cep" text,
	"address_street" text,
	"address_number" text,
	"address_complement" text,
	"address_neighborhood" text,
	"address_city" text,
	"address_state" text,
	"logo_url" text,
	"primary_color" text,
	"config" jsonb DEFAULT '{}'::jsonb,
	"plan_tier" "plan_tier" DEFAULT 'elite' NOT NULL,
	"subscription_status" "subscription_status" DEFAULT 'trialing' NOT NULL,
	"ai_monthly_credits" integer DEFAULT 0 NOT NULL,
	"ai_topup_credits" integer DEFAULT 0 NOT NULL,
	"last_credit_renewal" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tenants_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "vehicles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"type" "vehicle_type" NOT NULL,
	"body_type" "body_type" NOT NULL,
	"status" "vehicle_status" DEFAULT 'available' NOT NULL,
	"brand" text NOT NULL,
	"model" text NOT NULL,
	"version" text NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"short_code" text NOT NULL,
	"fipe_code" text,
	"fipe_price_register" numeric(12, 2),
	"license_plate" text NOT NULL,
	"vin" text,
	"year_manufacture" integer NOT NULL,
	"year_model" integer NOT NULL,
	"fuel_type" "fuel_type" NOT NULL,
	"transmission_type" "transmission_type" NOT NULL,
	"color" text NOT NULL,
	"armored" boolean DEFAULT false NOT NULL,
	"usage_unit_type" "usage_unit_type" DEFAULT 'km' NOT NULL,
	"usage_value" integer NOT NULL,
	"price" numeric(12, 2) NOT NULL,
	"promotional_price" numeric(12, 2),
	"ai_description" text,
	"options" jsonb DEFAULT '[]'::jsonb,
	"details" jsonb DEFAULT '[]'::jsonb,
	"photos" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "vehicles_short_code_unique" UNIQUE("short_code")
);
--> statement-breakpoint
CREATE TABLE "vehicle_plate_queries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"plate" text NOT NULL,
	"provider" text DEFAULT 'apiplacas' NOT NULL,
	"raw_payload" jsonb,
	"status" text DEFAULT 'success' NOT NULL,
	"detected_missing_fields" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "credit_ledger" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"operation_type" "credit_operation_type" NOT NULL,
	"amount" integer NOT NULL,
	"balance_after" integer NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_plate_queries" ADD CONSTRAINT "vehicle_plate_queries_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "credit_ledger" ADD CONSTRAINT "credit_ledger_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;