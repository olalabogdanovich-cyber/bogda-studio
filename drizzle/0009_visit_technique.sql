ALTER TABLE "visits" ADD COLUMN "layers" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "visits" ADD COLUMN "work_note" varchar(2000);--> statement-breakpoint
ALTER TABLE "visits" ADD CONSTRAINT "visits_layers_valid" CHECK ("visits"."layers" <@ array['base', 'color', 'top', 'strengthening', 'extension']::text[]);