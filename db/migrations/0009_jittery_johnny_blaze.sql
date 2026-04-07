CREATE TYPE "public"."billing_cycle" AS ENUM('trial', 'monthly', 'yearly');--> statement-breakpoint
CREATE TABLE "onboarding_state" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"current_step" integer DEFAULT 2 NOT NULL,
	"data" jsonb DEFAULT '{}'::jsonb,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "onboarding_state_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
ALTER TABLE "tenants" ALTER COLUMN "plan_tier" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "tenants" ALTER COLUMN "plan_tier" SET DEFAULT 'test_drive'::text;--> statement-breakpoint
ALTER TABLE "tenants" ALTER COLUMN "pending_plan_tier" SET DATA TYPE text;--> statement-breakpoint

-- Data migration: map old plan tier values to new ones
-- trialing tenants → test_drive
UPDATE "tenants" SET "plan_tier" = 'test_drive'
  WHERE "subscription_status" = 'trialing';--> statement-breakpoint
-- lite (non-trialing) → start
UPDATE "tenants" SET "plan_tier" = 'start'
  WHERE "plan_tier" = 'lite' AND "subscription_status" != 'trialing';--> statement-breakpoint
-- elite (active/pending/past_due) → turbo
UPDATE "tenants" SET "plan_tier" = 'turbo'
  WHERE "plan_tier" = 'elite' AND "subscription_status" IN ('active', 'pending', 'past_due');--> statement-breakpoint
-- elite (canceled/other) → start
UPDATE "tenants" SET "plan_tier" = 'start'
  WHERE "plan_tier" = 'elite';--> statement-breakpoint
-- pro → turbo
UPDATE "tenants" SET "plan_tier" = 'turbo'
  WHERE "plan_tier" = 'pro';--> statement-breakpoint
-- catch-all: any remaining old values → start
UPDATE "tenants" SET "plan_tier" = 'start'
  WHERE "plan_tier" NOT IN ('test_drive', 'start', 'turbo');--> statement-breakpoint

-- Migrate pending_plan_tier
UPDATE "tenants" SET "pending_plan_tier" = 'start'
  WHERE "pending_plan_tier" = 'lite';--> statement-breakpoint
UPDATE "tenants" SET "pending_plan_tier" = 'start'
  WHERE "pending_plan_tier" = 'elite';--> statement-breakpoint
UPDATE "tenants" SET "pending_plan_tier" = 'turbo'
  WHERE "pending_plan_tier" = 'pro';--> statement-breakpoint

DROP TYPE "public"."plan_tier";--> statement-breakpoint
CREATE TYPE "public"."plan_tier" AS ENUM('test_drive', 'start', 'turbo');--> statement-breakpoint
ALTER TABLE "tenants" ALTER COLUMN "plan_tier" SET DEFAULT 'test_drive'::"public"."plan_tier";--> statement-breakpoint
ALTER TABLE "tenants" ALTER COLUMN "plan_tier" SET DATA TYPE "public"."plan_tier" USING "plan_tier"::"public"."plan_tier";--> statement-breakpoint
ALTER TABLE "tenants" ALTER COLUMN "pending_plan_tier" SET DATA TYPE "public"."plan_tier" USING "pending_plan_tier"::"public"."plan_tier";--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "billing_cycle" "billing_cycle" DEFAULT 'trial' NOT NULL;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "trial_ends_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "trial_grace_period_ends_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "data_retention_deadline" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "plate_searches_used" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "plate_searches_limit" integer DEFAULT 3 NOT NULL;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "plate_search_cycle_start" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "onboarding_completed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "has_own_domain" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "own_domain_input" text;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "referral_source" text;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "current_platform" text;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "social_links" jsonb;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "first_vehicle_registered" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "onboarding_state" ADD CONSTRAINT "onboarding_state_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint

-- Set trial dates for test_drive tenants
UPDATE "tenants" SET
  "trial_ends_at" = "created_at" + interval '7 days',
  "trial_grace_period_ends_at" = "created_at" + interval '14 days',
  "data_retention_deadline" = "created_at" + interval '104 days'
  WHERE "plan_tier" = 'test_drive';--> statement-breakpoint

-- Set billing_cycle based on subscription status
UPDATE "tenants" SET "billing_cycle" = 'monthly'
  WHERE "subscription_status" IN ('active', 'pending', 'past_due');--> statement-breakpoint

-- Set plate search limits per plan
UPDATE "tenants" SET "plate_searches_limit" = 3 WHERE "plan_tier" = 'test_drive';--> statement-breakpoint
UPDATE "tenants" SET "plate_searches_limit" = 20 WHERE "plan_tier" = 'start';--> statement-breakpoint
UPDATE "tenants" SET "plate_searches_limit" = 60 WHERE "plan_tier" = 'turbo';--> statement-breakpoint

-- Mark existing tenants as onboarding complete (they already went through old flow)
UPDATE "tenants" SET "onboarding_completed_at" = "created_at"
  WHERE "onboarding_completed_at" IS NULL;