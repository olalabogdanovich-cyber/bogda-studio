CREATE TABLE "settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"payout_percent" integer DEFAULT 40 NOT NULL,
	CONSTRAINT "settings_single_row" CHECK ("settings"."id" = 1),
	CONSTRAINT "settings_payout_percent_valid" CHECK ("settings"."payout_percent" between 0 and 100)
);
--> statement-breakpoint
ALTER TABLE "visits" ADD COLUMN "payout_percent" integer DEFAULT 40 NOT NULL;--> statement-breakpoint
ALTER TABLE "visits" ADD CONSTRAINT "visits_payout_percent_valid" CHECK ("visits"."payout_percent" between 0 and 100);