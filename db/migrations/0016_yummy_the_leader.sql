ALTER TABLE "tenants" ADD COLUMN "billing_origin" text;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "discount_percent" integer;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "discount_notes" text;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "is_lifetime" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "admin_notes" text;