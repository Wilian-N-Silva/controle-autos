CREATE TYPE "public"."ai_generation_kind" AS ENUM('description', 'post');--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ALTER COLUMN "platform" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "user_id" uuid;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "kind" "ai_generation_kind" DEFAULT 'post' NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "model" text;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "temperature" real;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "max_tokens" integer;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "prompt_version" text;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "angle" text;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "tokens_input" integer;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "tokens_output" integer;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "latency_ms" integer;--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD COLUMN "cost_usd" numeric(12, 6);--> statement-breakpoint
ALTER TABLE "ai_generated_texts" ADD CONSTRAINT "ai_generated_texts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;