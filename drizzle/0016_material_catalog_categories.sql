ALTER TABLE "materials" ADD COLUMN "normalized_name" text;--> statement-breakpoint
ALTER TABLE "materials" ADD COLUMN "categories" text[];--> statement-breakpoint
ALTER TABLE "materials" ADD COLUMN "archived_at" timestamp with time zone;--> statement-breakpoint
UPDATE "materials" AS catalog
SET "normalized_name" = catalog."key",
    "categories" = COALESCE(
      (SELECT array_agg(DISTINCT used."category" ORDER BY used."category")
       FROM "visit_materials" AS used WHERE used."material_key" = catalog."key"),
      ARRAY['extra']::text[]
    );--> statement-breakpoint
ALTER TABLE "materials" ALTER COLUMN "normalized_name" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "materials" ALTER COLUMN "categories" SET NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "materials_active_name_idx" ON "materials" USING btree ("normalized_name") WHERE "materials"."archived_at" is null;
