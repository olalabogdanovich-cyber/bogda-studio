DROP INDEX "visits_recent_idx";--> statement-breakpoint
DROP INDEX "visits_client_recent_idx";--> statement-breakpoint
ALTER TABLE "visits" ADD COLUMN "visit_time" time;--> statement-breakpoint
-- Сохранённые посещения: время создания записи по Варшаве, округлённое до ближайших 20 минут (не позже 23:40).
UPDATE "visits" SET "visit_time" = make_time(rounded.minutes / 60, rounded.minutes % 60, 0)
FROM (
  SELECT "id", least(
    round((
      extract(hour FROM "created_at" AT TIME ZONE 'Europe/Warsaw') * 60
      + extract(minute FROM "created_at" AT TIME ZONE 'Europe/Warsaw')
    ) / 20.0) * 20,
    1420
  )::int AS minutes
  FROM "visits"
) AS rounded
WHERE "visits"."id" = rounded."id";--> statement-breakpoint
ALTER TABLE "visits" ALTER COLUMN "visit_time" SET NOT NULL;--> statement-breakpoint
CREATE INDEX "visits_recent_idx" ON "visits" USING btree ("date","visit_time","created_at","id");--> statement-breakpoint
CREATE INDEX "visits_client_recent_idx" ON "visits" USING btree ("client_id","date","visit_time","created_at","id");
