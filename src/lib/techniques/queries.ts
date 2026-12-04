import { and, asc, eq, isNull } from 'drizzle-orm'
import { db } from '@/db'
import { techniques } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isRecordId } from '@/lib/workspace/id'

/** Технологии из списка мастера, без убранных в архив. */
export async function listTechniques() {
  await requireSession()
  return db
    .select({ id: techniques.id, category: techniques.category, name: techniques.name })
    .from(techniques)
    .where(isNull(techniques.archivedAt))
    .orderBy(asc(techniques.category), asc(techniques.name), asc(techniques.id))
}

export async function getTechnique(id: string) {
  await requireSession()
  if (!isRecordId(id)) return undefined
  const [technique] = await db
    .select()
    .from(techniques)
    .where(and(eq(techniques.id, id), isNull(techniques.archivedAt)))
    .limit(1)
  return technique
}
