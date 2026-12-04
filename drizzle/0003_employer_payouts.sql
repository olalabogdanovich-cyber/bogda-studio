CREATE TABLE "employer_payouts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"amount_in_grosze" integer NOT NULL,
	"received_date" date NOT NULL,
	"period_start" date NOT NULL,
	"note" varchar(2000),
	CONSTRAINT "employer_payouts_amount_positive" CHECK ("employer_payouts"."amount_in_grosze" > 0),
	CONSTRAINT "employer_payouts_period_first_day" CHECK (extract(day from "employer_payouts"."period_start") = 1)
);
--> statement-breakpoint
CREATE INDEX "employer_payouts_period_received_idx" ON "employer_payouts" USING btree ("period_start","received_date","id");