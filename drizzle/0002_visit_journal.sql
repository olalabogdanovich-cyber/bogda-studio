CREATE TABLE "clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(120) NOT NULL,
	"note" varchar(2000),
	CONSTRAINT "clients_name_not_blank" CHECK (length(btrim("clients"."name")) > 0)
);
--> statement-breakpoint
CREATE TABLE "visit_services" (
	"visit_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"service_id" uuid NOT NULL,
	"name" varchar(120) NOT NULL,
	"unit_price_in_grosze" integer NOT NULL,
	"quantity" integer NOT NULL,
	CONSTRAINT "visit_services_visit_id_position_pk" PRIMARY KEY("visit_id","position"),
	CONSTRAINT "visit_services_price_nonnegative" CHECK ("visit_services"."unit_price_in_grosze" >= 0),
	CONSTRAINT "visit_services_quantity_valid" CHECK ("visit_services"."quantity" between 1 and 999)
);
--> statement-breakpoint
CREATE TABLE "visits" (
	"id" uuid PRIMARY KEY NOT NULL,
	"client_id" uuid,
	"date" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"total_in_grosze" integer NOT NULL,
	"tips_in_grosze" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "visits_total_nonnegative" CHECK ("visits"."total_in_grosze" >= 0),
	CONSTRAINT "visits_tips_nonnegative" CHECK ("visits"."tips_in_grosze" >= 0)
);
--> statement-breakpoint
ALTER TABLE "visit_services" ADD CONSTRAINT "visit_services_visit_id_visits_id_fk" FOREIGN KEY ("visit_id") REFERENCES "public"."visits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visit_services" ADD CONSTRAINT "visit_services_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visits" ADD CONSTRAINT "visits_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "visits_recent_idx" ON "visits" USING btree ("date","created_at","id");--> statement-breakpoint
CREATE INDEX "visits_client_recent_idx" ON "visits" USING btree ("client_id","date","created_at","id");