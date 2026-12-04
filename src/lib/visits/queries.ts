import { and, asc, desc, eq, gte, lt, sql } from 'drizzle-orm'
import { db } from '@/db'
import { clients, visits, visitServices } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { shiftMonth } from '@/lib/workspace/date'
import { isRecordId } from '@/lib/workspace/id'

export type VisitSummary = {
  id: string
  date: string
  clientName: string | null
  totalInGrosze: number
  tipsInGrosze: number
  firstService: string | null
  serviceCount: number
}

/**
 * Посещения от новых к старым. date — один день (ГГГГ-ММ-ДД), month — месяц (ГГГГ-ММ).
 */
export async function listVisits({
  clientId,
  limit,
  date,
  month,
}: { clientId?: string; limit?: number; date?: string; month?: string } = {}) {
  await requireSession()
  const query = db
    .select({
      id: visits.id,
      date: visits.date,
      clientName: clients.name,
      totalInGrosze: visits.totalInGrosze,
      tipsInGrosze: visits.tipsInGrosze,
      firstService: sql<string | null>`(
        select ${visitServices.name} from ${visitServices}
        where ${visitServices.visitId} = ${visits.id}
        order by ${visitServices.position} limit 1
      )`,
      serviceCount: sql<number>`(
        select count(*)::int from ${visitServices}
        where ${visitServices.visitId} = ${visits.id}
      )`,
    })
    .from(visits)
    .leftJoin(clients, eq(visits.clientId, clients.id))
    .where(
      and(
        clientId ? eq(visits.clientId, clientId) : undefined,
        date ? eq(visits.date, date) : undefined,
        month ? gte(visits.date, `${month}-01`) : undefined,
        month ? lt(visits.date, `${shiftMonth(month, 1)}-01`) : undefined,
      ),
    )
    .orderBy(desc(visits.date), desc(visits.createdAt), desc(visits.id))

  return limit ? query.limit(limit) : query
}

export async function getVisit(id: string) {
  await requireSession()
  if (!isRecordId(id)) return undefined

  const rows = await db
    .select({ visit: visits, clientName: clients.name, item: visitServices })
    .from(visits)
    .leftJoin(clients, eq(visits.clientId, clients.id))
    .leftJoin(visitServices, eq(visits.id, visitServices.visitId))
    .where(eq(visits.id, id))
    .orderBy(asc(visitServices.position))

  const [record] = rows
  if (!record) return undefined

  const items = rows.flatMap(({ item }) => (item ? [item] : []))
  return { ...record.visit, clientName: record.clientName, items }
}
