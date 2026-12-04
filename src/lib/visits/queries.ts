import { and, asc, desc, eq, gte, inArray, isNotNull, lt, sql } from 'drizzle-orm'
import { db } from '@/db'
import { clients, visits, visitServices } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { shiftMonth } from '@/lib/workspace/date'
import { isRecordId } from '@/lib/workspace/id'

export type VisitSummary = {
  id: string
  date: string
  clientName: string | null
  clientIsOwn: boolean | null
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
      clientIsOwn: clients.isOwn,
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
    .select({
      visit: visits,
      clientName: clients.name,
      clientIsOwn: clients.isOwn,
      item: visitServices,
    })
    .from(visits)
    .leftJoin(clients, eq(visits.clientId, clients.id))
    .leftJoin(visitServices, eq(visits.id, visitServices.visitId))
    .where(eq(visits.id, id))
    .orderBy(asc(visitServices.position))

  const [record] = rows
  if (!record) return undefined

  const items = rows.flatMap(({ item }) => (item ? [item] : []))
  return {
    ...record.visit,
    clientName: record.clientName,
    clientIsOwn: record.clientIsOwn ?? false,
    items,
  }
}

export type LastServices = Record<string, { serviceId: string; quantity: number }[]>

/** Услуги и количество из последнего посещения каждой клиентки, для подстановки в форму. */
export async function lastServicesByClient(): Promise<LastServices> {
  await requireSession()
  const latest = await db
    .selectDistinctOn([visits.clientId], { clientId: visits.clientId, visitId: visits.id })
    .from(visits)
    .where(isNotNull(visits.clientId))
    .orderBy(visits.clientId, desc(visits.date), desc(visits.createdAt), desc(visits.id))
  if (!latest.length) return {}

  const lines = await db
    .select({
      visitId: visitServices.visitId,
      serviceId: visitServices.serviceId,
      quantity: visitServices.quantity,
    })
    .from(visitServices)
    .where(
      inArray(
        visitServices.visitId,
        latest.map((row) => row.visitId),
      ),
    )
    .orderBy(asc(visitServices.position))

  const byVisit = new Map<string, { serviceId: string; quantity: number }[]>()
  for (const { visitId, serviceId, quantity } of lines) {
    byVisit.set(visitId, [...(byVisit.get(visitId) ?? []), { serviceId, quantity }])
  }
  return Object.fromEntries(
    latest.flatMap(({ clientId, visitId }) =>
      clientId ? [[clientId, byVisit.get(visitId) ?? []]] : [],
    ),
  )
}
