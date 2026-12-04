import { and, desc, eq, gte, lt, sql, sum } from 'drizzle-orm'
import { db } from '@/db'
import { employerPayouts, visits } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isRecordId } from '@/lib/workspace/id'
import { payoutMonthRange } from './month'
import { payoutSummary } from './summary'

export async function monthlyPayouts(month: string) {
  await requireSession()
  const { start, end } = payoutMonthRange(month)

  const [payouts, [visitTotals]] = await Promise.all([
    db
      .select()
      .from(employerPayouts)
      .where(eq(employerPayouts.periodStart, start))
      .orderBy(desc(employerPayouts.receivedDate), desc(employerPayouts.id)),
    db
      .select({
        weighted: sql<
          string | null
        >`sum(${visits.totalInGrosze}::bigint * ${visits.payoutPercent})`,
        tips: sum(visits.tipsInGrosze),
      })
      .from(visits)
      .where(and(gte(visits.date, start), lt(visits.date, end))),
  ])

  const paid = payouts.reduce((total, row) => total + BigInt(row.amountInGrosze), BigInt(0))

  return {
    payouts,
    summary: payoutSummary(
      BigInt(visitTotals.weighted ?? 0),
      BigInt(visitTotals.tips ?? 0),
      paid,
    ),
  }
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
