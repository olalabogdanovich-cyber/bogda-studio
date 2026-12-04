import { asc, eq } from 'drizzle-orm'
import { db } from '@/db'
import { clients } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isRecordId } from '@/lib/workspace/id'

export async function listClients() {
  await requireSession()
  return db
    .select({ id: clients.id, name: clients.name })
    .from(clients)
    .orderBy(asc(clients.name), asc(clients.id))
}

export async function getClient(id: string) {
  await requireSession()
  if (!isRecordId(id)) return undefined
  const [client] = await db.select().from(clients).where(eq(clients.id, id)).limit(1)
  return client
}
