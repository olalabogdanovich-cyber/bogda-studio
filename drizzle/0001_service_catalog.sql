CREATE TABLE "services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(120) NOT NULL,
	"category" text NOT NULL,
	"price_in_grosze" integer NOT NULL,
	CONSTRAINT "services_name_not_blank" CHECK (length(btrim("services"."name")) > 0),
	CONSTRAINT "services_category_valid" CHECK ("services"."category" in ('manicure', 'pedicure', 'extras')),
	CONSTRAINT "services_price_nonnegative" CHECK ("services"."price_in_grosze" >= 0)
);
