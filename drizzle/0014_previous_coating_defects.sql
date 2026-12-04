ALTER TABLE "visits" ADD COLUMN "coating_defects" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "visits" ADD COLUMN "coating_note" text;