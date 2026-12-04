import { asc, count, eq, max } from 'drizzle-orm'
import { db } from '@/db'
import { clients, visits } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isRecordId } from '@/lib/workspace/id'

export async function countClients() {
  await requireSession()
  const [result] = await db.select({ total: count() }).from(clients)
  return result.total
}

/** Клиенты по алфавиту с датой последнего посещения. */
export async function listClients() {
  await requireSession()
  // JOIN, а не подзапрос: в выборке из одной таблицы Drizzle не квалифицирует колонки,
  // и clients.id внутри подзапроса читался бы как visits.id.
  return db
    .select({
      id: clients.id,
      name: clients.name,
      isOwn: clients.isOwn,
      lastVisit: max(visits.date),
    })
    .from(clients)
    .leftJoin(visits, eq(visits.clientId, clients.id))
    .groupBy(clients.id)
    .orderBy(asc(clients.name), asc(clients.id))
}

export async function getClient(id: string) {
  await requireSession()
  if (!isRecordId(id)) return undefined
  const [client] = await db.select().from(clients).where(eq(clients.id, id)).limit(1)
  return client
}
