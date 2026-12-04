import { asc, desc, eq } from 'drizzle-orm'
import { db } from '@/db'
import { clients, visits, visitServices } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isRecordId } from '@/lib/workspace/id'

export type VisitSummary = {
  id: string
  date: string
  clientName: string | null
  totalInGrosze: number
}

export async function listVisits({
  clientId,
  limit,
}: { clientId?: string; limit?: number } = {}) {
  await requireSession()
  const query = db
    .select({
      id: visits.id,
      date: visits.date,
      clientName: clients.name,
      totalInGrosze: visits.totalInGrosze,
    })
    .from(visits)
    .leftJoin(clients, eq(visits.clientId, clients.id))
    .where(clientId ? eq(visits.clientId, clientId) : undefined)
    .orderBy(desc(visits.date), desc(visits.createdAt), desc(visits.id))

  return limit ? query.limit(limit) : query
}

export async function getVisit(id: string) {
  await requireSession()
  if (!isRecordId(id)) return undefined

  const [record] = await db
    .select({ visit: visits, clientName: clients.name })
    .from(visits)
    .leftJoin(clients, eq(visits.clientId, clients.id))
    .where(eq(visits.id, id))
    .limit(1)
  if (!record) return undefined

  const items = await db
    .select()
    .from(visitServices)
    .where(eq(visitServices.visitId, id))
    .orderBy(asc(visitServices.position))

  return { ...record.visit, clientName: record.clientName, items }
}
