import { and, asc, eq, isNull } from 'drizzle-orm'
import { db } from '@/db'
import { services } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isRecordId } from '@/lib/workspace/id'
import type { ServiceCategory } from './catalog'

/** Услуги каталога без убранных в архив. null — каталог недоступен. */
export async function listServices(category?: ServiceCategory) {
  await requireSession()

  try {
    return await db
      .select()
      .from(services)
      .where(
        and(
          isNull(services.archivedAt),
          category ? eq(services.category, category) : undefined,
        ),
      )
      .orderBy(asc(services.name), asc(services.id))
  } catch {
    return null
  }
}

/** Услуга каталога для исправления. Убранная в архив не находится. */
export async function getService(id: string) {
  await requireSession()
  if (!isRecordId(id)) return undefined
  const [service] = await db
    .select()
    .from(services)
    .where(and(eq(services.id, id), isNull(services.archivedAt)))
    .limit(1)
  return service
}
