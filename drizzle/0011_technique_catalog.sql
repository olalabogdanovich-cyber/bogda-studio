-- Технологии посещений из прошлой версии — тестовые данные, очищаются.
DELETE FROM "visit_techniques";--> statement-breakpoint
CREATE TABLE "techniques" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" text NOT NULL,
	"name" varchar(120) NOT NULL,
	"archived_at" timestamp with time zone,
	CONSTRAINT "techniques_category_valid" CHECK ("techniques"."category" in ('manicure', 'pedicure')),
	CONSTRAINT "techniques_name_not_blank" CHECK (length(btrim("techniques"."name")) > 0)
);
--> statement-breakpoint
ALTER TABLE "visit_techniques" DROP CONSTRAINT "visit_techniques_layers_valid";--> statement-breakpoint
ALTER TABLE "visit_techniques" DROP COLUMN "layers";