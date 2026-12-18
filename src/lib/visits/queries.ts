import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, lt, sql } from 'drizzle-orm'
import { db } from '@/db'
import {
  clients,
  materials,
  services,
  visitMaterials,
  visits,
  visitServices,
  visitTechniques,
} from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { shiftMonth } from '@/lib/workspace/date'
import { isRecordId } from '@/lib/workspace/id'
import type { CatalogMaterial, VisitMaterial } from './materials'
import type { Technique, TechniqueCategory } from './technique'

export type VisitSummary = {
  id: string
  date: string
  /** ЧЧ:ММ */
  time: string
  clientName: string | null
  clientIsOwn: boolean | null
  totalInGrosze: number
  tipsInGrosze: number
  payoutPercent: number
  /** Первые две услуги по порядку, с количеством больше одной: «Дизайн × 2». */
  services: string[]
  serviceCount: number
}

/**
 * Посещения от новых к старым по дате и времени. date — один день (ГГГГ-ММ-ДД), month — месяц (ГГГГ-ММ).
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
      time: sql<string>`to_char(${visits.time}, 'HH24:MI')`,
      clientName: clients.name,
      clientIsOwn: clients.isOwn,
      totalInGrosze: visits.totalInGrosze,
      tipsInGrosze: visits.tipsInGrosze,
      payoutPercent: visits.payoutPercent,
      services: sql<string[]>`(
        select coalesce(json_agg(line.label order by line.position), '[]'::json)
        from (
          select ${visitServices.position} as position,
            ${visitServices.name}
              || case when ${visitServices.quantity} > 1
                then ' × ' || ${visitServices.quantity} else '' end as label
          from ${visitServices}
          where ${visitServices.visitId} = ${visits.id}
          order by ${visitServices.position}
          limit 2
        ) as line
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
    .orderBy(desc(visits.date), desc(visits.time), desc(visits.createdAt), desc(visits.id))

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
      itemCategory: services.category,
    })
    .from(visits)
    .leftJoin(clients, eq(visits.clientId, clients.id))
    .leftJoin(visitServices, eq(visits.id, visitServices.visitId))
    .leftJoin(services, eq(visitServices.serviceId, services.id))
    .where(eq(visits.id, id))
    .orderBy(asc(visitServices.position))

  const [record] = rows
  if (!record) return undefined

  const items = rows.flatMap(({ item, itemCategory }) =>
    item ? [{ ...item, category: itemCategory }] : [],
  )
  const [techniqueRows, materialRows] = await Promise.all([
    db
      .select()
      .from(visitTechniques)
      .where(eq(visitTechniques.visitId, id))
      .orderBy(asc(visitTechniques.category)),
    db
      .select()
      .from(visitMaterials)
      .where(eq(visitMaterials.visitId, id))
      .orderBy(asc(visitMaterials.position)),
  ])
  const techniques: Technique[] = techniqueRows.map(({ category, name, note }) => ({
    category,
    name,
    note,
  }))
  const usedMaterials: VisitMaterial[] = materialRows.map(
    ({ category, name, materialKey, position }) => ({
      category,
      name,
      materialKey,
      originalPosition: position,
    }),
  )
  return {
    ...record.visit,
    clientName: record.clientName,
    clientIsOwn: record.clientIsOwn ?? false,
    items,
    techniques,
    materials: usedMaterials,
  }
}

export async function listMaterials(): Promise<CatalogMaterial[]> {
  await requireSession()
  const rows = await db
    .select({
      key: materials.key,
      name: materials.name,
      categories: materials.categories,
      note: materials.note,
      category: visitMaterials.category,
      lastUsed: sql<
        string | null
      >`to_char(max(${visits.date} + ${visits.time}), 'YYYY-MM-DD HH24:MI:SS')`,
    })
    .from(materials)
    .leftJoin(visitMaterials, eq(visitMaterials.materialKey, materials.key))
    .leftJoin(visits, eq(visits.id, visitMaterials.visitId))
    .where(isNull(materials.archivedAt))
    .groupBy(
      materials.key,
      materials.name,
      materials.categories,
      materials.note,
      visitMaterials.category,
    )

  const catalog = new Map<string, CatalogMaterial>()
  for (const { key, name, categories, note, category, lastUsed } of rows) {
    const material = catalog.get(key) ?? { key, name, categories, note, lastUsed: {} }
    if (category && lastUsed) material.lastUsed[category] = lastUsed
    catalog.set(key, material)
  }
  return [...catalog.values()]
}

export type LastServices = Record<
  string,
  {
    services: { serviceId: string; quantity: number }[]
    techniques: Partial<Record<TechniqueCategory, string>>
  }
>

/** Услуги, количество и технологии из последнего посещения каждого клиента. */
export async function lastServicesByClient(): Promise<LastServices> {
  await requireSession()
  const latest = await db
    .selectDistinctOn([visits.clientId], { clientId: visits.clientId, visitId: visits.id })
    .from(visits)
    .where(isNotNull(visits.clientId))
    .orderBy(
      visits.clientId,
      desc(visits.date),
      desc(visits.time),
      desc(visits.createdAt),
      desc(visits.id),
    )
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

  const techniqueRows = await db
    .select({
      visitId: visitTechniques.visitId,
      category: visitTechniques.category,
      name: visitTechniques.name,
    })
    .from(visitTechniques)
    .where(
      inArray(
        visitTechniques.visitId,
        latest.map((row) => row.visitId),
      ),
    )
  const techniquesByVisit = new Map<string, Partial<Record<TechniqueCategory, string>>>()
  for (const { visitId, category, name } of techniqueRows) {
    if (name)
      techniquesByVisit.set(visitId, { ...techniquesByVisit.get(visitId), [category]: name })
  }

  const byVisit = new Map<string, { serviceId: string; quantity: number }[]>()
  for (const { visitId, serviceId, quantity } of lines) {
    byVisit.set(visitId, [...(byVisit.get(visitId) ?? []), { serviceId, quantity }])
  }
  return Object.fromEntries(
    latest.flatMap(({ clientId, visitId }) =>
      clientId
        ? [
            [
              clientId,
              {
                services: byVisit.get(visitId) ?? [],
                techniques: techniquesByVisit.get(visitId) ?? {},
              },
            ],
          ]
        : [],
    ),
  )
}
