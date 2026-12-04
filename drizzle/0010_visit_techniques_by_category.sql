CREATE TABLE "visit_techniques" (
	"visit_id" uuid NOT NULL,
	"category" text NOT NULL,
	"layers" text[] DEFAULT '{}'::text[] NOT NULL,
	"note" varchar(2000),
	CONSTRAINT "visit_techniques_visit_id_category_pk" PRIMARY KEY("visit_id","category"),
	CONSTRAINT "visit_techniques_category_valid" CHECK ("visit_techniques"."category" in ('manicure', 'pedicure')),
	CONSTRAINT "visit_techniques_layers_valid" CHECK ("visit_techniques"."layers" <@ array['base', 'color', 'top', 'strengthening', 'extension']::text[])
);
--> statement-breakpoint
ALTER TABLE "visits" DROP CONSTRAINT "visits_layers_valid";--> statement-breakpoint
ALTER TABLE "visit_techniques" ADD CONSTRAINT "visit_techniques_visit_id_visits_id_fk" FOREIGN KEY ("visit_id") REFERENCES "public"."visits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visits" DROP COLUMN "layers";--> statement-breakpoint
ALTER TABLE "visits" DROP COLUMN "work_note";