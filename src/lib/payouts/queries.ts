import { desc, eq, sql, sum } from 'drizzle-orm'
import { db } from '@/db'
import { employerPayouts, visits } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isRecordId } from '@/lib/workspace/id'
import {
  accruedFromWeighted,
  fillPeriods,
  periodKeys,
  type IncomePeriod,
  type IncomeUnit,
} from './income'
import { payoutSummary } from './summary'

/**
 * Долг работодателя на сегодня. unpaidSince — дата первого посещения, которое выплаты
 * ещё не покрыли: выплаты засчитываются за посещения по порядку дат.
 */
export async function employerDebt() {
  await requireSession()
  const [[accrual], [payments]] = await Promise.all([
    db
      .select({
        weighted: sql<
          string | null
        >`sum(${visits.totalInGrosze}::bigint * ${visits.payoutPercent})`,
      })
      .from(visits),
    db.select({ paid: sum(employerPayouts.amountInGrosze) }).from(employerPayouts),
  ])
  const paid = BigInt(payments.paid ?? 0)
  const summary = payoutSummary(BigInt(accrual.weighted ?? 0), paid)

  // Накопленная моя часть по порядку посещений; первое, где она больше полученного.
  const [first] =
    summary.outstanding > BigInt(0)
      ? await db
          .execute<{ date: string }>(
            sql`
          select date::text as date from (
            select ${visits.date} as date,
              sum(${visits.totalInGrosze}::bigint * ${visits.payoutPercent}) over (
                order by ${visits.date}, ${visits.time}, ${visits.createdAt}, ${visits.id}
              ) as running
            from ${visits}
          ) as accrual
          where running > ${(paid * BigInt(100)).toString()}::numeric
          order by date
          limit 1
        `,
          )
          .then((result) => result.rows)
      : []

  return { ...summary, unpaidSince: first?.date ?? null }
}

/** Все выплаты от новых к старым. */
export async function listPayouts() {
  await requireSession()
  return db
    .select()
    .from(employerPayouts)
    .orderBy(desc(employerPayouts.receivedDate), desc(employerPayouts.id))
}

export async function getPayout(id: string) {
  await requireSession()
  if (!isRecordId(id)) return undefined

  const [record] = await db
    .select()
    .from(employerPayouts)
    .where(eq(employerPayouts.id, id))
    .limit(1)
  return record
}

/** Доход за последние count недель или месяцев, от старых к новым; пустые периоды — нули. */
export async function incomeByPeriod(unit: IncomeUnit, todayIso: string, count = 12) {
  await requireSession()
  const keys = periodKeys(unit, todayIso, count)
  const result = await db.execute<{
    start: string
    weighted: string
    tips: number
    visits: number
    services: number
    services_total: string
  }>(sql`
    select
      date_trunc(${unit}, v.date)::date::text as start,
      sum(v.total_in_grosze::bigint * v.payout_percent)::text as weighted,
      sum(v.tips_in_grosze)::int as tips,
      count(*)::int as visits,
      coalesce(sum(lines.quantity), 0)::int as services,
      sum(v.total_in_grosze)::bigint::text as services_total
    from visits v
    left join (
      select visit_id, sum(quantity) as quantity from visit_services group by visit_id
    ) lines on lines.visit_id = v.id
    where v.date >= ${keys[0]}::date
    group by 1
  `)
  const rows: IncomePeriod[] = result.rows.map((row) => ({
    start: row.start,
    accrued: accruedFromWeighted(row.weighted),
    tips: row.tips,
    visits: row.visits,
    services: row.services,
    servicesTotal: Number(row.services_total),
  }))
  return fillPeriods(rows, keys)
}
