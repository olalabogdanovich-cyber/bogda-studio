import { and, asc, desc, eq, isNull, sql } from 'drizzle-orm'
import { db } from '@/db'
import { clients, materials, visitMaterials, visits } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isMaterialKey, type MaterialCategory } from '@/lib/visits/materials'
import { isRecordId } from '@/lib/workspace/id'

export async function listMaterialCatalog() {
  await requireSession()
  return db
    .select({
      key: materials.key,
      name: materials.name,
      categories: materials.categories,
    })
    .from(materials)
    .where(isNull(materials.archivedAt))
    .orderBy(asc(materials.normalizedName))
}

export async function getMaterial(key: unknown, includeArchived = false) {
  await requireSession()
  if (!isMaterialKey(key)) return undefined
  const [material] = await db
    .select()
    .from(materials)
    .where(
      and(eq(materials.key, key), includeArchived ? undefined : isNull(materials.archivedAt)),
    )
  return material
}

export async function materialOriginVisit(key: string, fromVisit: unknown) {
  if (!isRecordId(fromVisit)) return undefined
  await requireSession()
  const [origin] = await db
    .select({ id: visitMaterials.visitId })
    .from(visitMaterials)
    .where(and(eq(visitMaterials.materialKey, key), eq(visitMaterials.visitId, fromVisit)))
    .limit(1)
  return origin?.id
}

const materialHistoryPageSize = 10

export async function listMaterialVisits(key: string, page: number) {
  await requireSession()
  const rows = await db
    .select({
      id: visits.id,
      date: visits.date,
      time: visits.time,
      clientName: clients.name,
      categories: sql<MaterialCategory[]>`json_agg(distinct ${visitMaterials.category})`,
    })
    .from(visitMaterials)
    .innerJoin(visits, eq(visits.id, visitMaterials.visitId))
    .leftJoin(clients, eq(clients.id, visits.clientId))
    .where(eq(visitMaterials.materialKey, key))
    .groupBy(visits.id, clients.name)
    .orderBy(desc(visits.date), desc(visits.time), desc(visits.createdAt), desc(visits.id))
    .limit(materialHistoryPageSize + 1)
    .offset((page - 1) * materialHistoryPageSize)
  return {
    entries: rows.slice(0, materialHistoryPageSize),
    hasMore: rows.length > materialHistoryPageSize,
  }
}
