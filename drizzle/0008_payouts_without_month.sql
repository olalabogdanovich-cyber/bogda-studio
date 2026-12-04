-- Расчётный месяц убирается. Чтобы он не пропал, пустые заметки получают «За <месяц> <год>».
UPDATE "employer_payouts"
SET "note" = 'За ' || (ARRAY['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'])[extract(month from "period_start")::int] || ' ' || extract(year from "period_start")::int
WHERE "note" IS NULL OR btrim("note") = '';--> statement-breakpoint
ALTER TABLE "employer_payouts" DROP CONSTRAINT "employer_payouts_period_first_day";--> statement-breakpoint
DROP INDEX "employer_payouts_period_received_idx";--> statement-breakpoint
CREATE INDEX "employer_payouts_received_idx" ON "employer_payouts" USING btree ("received_date","id");--> statement-breakpoint
ALTER TABLE "employer_payouts" DROP COLUMN "period_start";