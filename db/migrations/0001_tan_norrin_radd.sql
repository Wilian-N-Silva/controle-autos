ALTER TABLE "vehicles" ADD COLUMN "short_code" text NOT NULL;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_short_code_unique" UNIQUE("short_code");