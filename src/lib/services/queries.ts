import { asc, eq } from 'drizzle-orm'
import { db } from '@/db'
import { services } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import type { ServiceCategory } from './catalog'

export async function listServices(category?: ServiceCategory) {
  await requireSession()

  try {
    return await db
      .select()
      .from(services)
      .where(category ? eq(services.category, category) : undefined)
      .orderBy(asc(services.name), asc(services.id))
  } catch {
    return null
  }
}
