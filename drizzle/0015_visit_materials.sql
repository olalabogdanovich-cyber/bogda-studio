CREATE TABLE "materials" (
	"key" text PRIMARY KEY NOT NULL,
	"name" varchar(160) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "visit_materials" (
	"visit_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"category" text NOT NULL,
	"material_key" text,
	"name" varchar(160) NOT NULL,
	CONSTRAINT "visit_materials_visit_id_position_pk" PRIMARY KEY("visit_id","position")
);
--> statement-breakpoint
ALTER TABLE "visit_materials" ADD CONSTRAINT "visit_materials_visit_id_visits_id_fk" FOREIGN KEY ("visit_id") REFERENCES "public"."visits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visit_materials" ADD CONSTRAINT "visit_materials_material_key_materials_key_fk" FOREIGN KEY ("material_key") REFERENCES "public"."materials"("key") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "visit_materials_catalog_idx" ON "visit_materials" USING btree ("material_key");