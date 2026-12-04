'use server'

import { and, eq, inArray, isNull, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getDb } from '@/db'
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
import { readClientFields } from '@/lib/clients/fields'
import { parsePayoutPercent } from '@/lib/payouts/percent'
import { maxPriceInGrosze, parseServicePrice } from '@/lib/services/catalog'
import { parseVisitDate } from '@/lib/workspace/date'
import { parseVisitTime } from '@/lib/workspace/time'
import { isRecordId } from '@/lib/workspace/id'
import { coatingDefectOptions, maxCoatingNoteLength, type CoatingDefect } from './coating'
import { readMaterialChoices } from './materials'
import {
  isTechniqueCategory,
  maxTechniqueNameLength,
  maxWorkNoteLength,
  type Technique,
} from './technique'

export type VisitErrors = Partial<
  Record<
    | 'date'
    | 'time'
    | 'client'
    | 'clientName'
    | 'clientNote'
    | 'coating'
    | 'services'
    | 'materials'
    | 'total'
    | 'tips'
    | 'percent'
    | 'technique'
    | 'form'
    | 'conflict',
    string
  >
>

function readPrice(data: FormData, key: string, emptyValue: number | undefined) {
  const value = data.get(key)
  if (typeof value !== 'string') return null
  return value.trim() ? parseServicePrice(value) : emptyValue
}

type VisitResult = { id: string; errors?: never } | { errors: VisitErrors }
type SavedLine = typeof visitServices.$inferSelect
type VisitDraft =
  | { errors: VisitErrors }
  | {
      errors?: never
      visit: {
        id: string
        clientId: string | null
        date: string
        time: string
        totalInGrosze: number
        tipsInGrosze: number
        payoutPercent: number
        coatingDefects: CoatingDefect[]
        coatingNote: string | null
      }
      lines: SavedLine[]
      materialLines: (typeof visitMaterials.$inferInsert)[]
      techniques: Technique[]
      newClient: (typeof clients.$inferInsert & { id: string }) | null
    }

function visitSaved(id: string, ...clientIds: (string | null)[]) {
  revalidatePath('/')
  revalidatePath('/visits')
  revalidatePath('/visits/new')
  revalidatePath(`/visits/${id}`)
  revalidatePath('/payouts')
  if (clientIds.some(Boolean)) revalidatePath('/clients')
  for (const clientId of new Set(clientIds)) {
    if (clientId) revalidatePath(`/clients/${clientId}`)
  }
  return { id }
}

/**
 * Литерал массива Postgres для одного параметра: внутри sql`` Drizzle раскрывает JS-массив
 * в список параметров. Значения уже проверены по белому списку.
 */
function textArray(values: readonly string[]) {
  return `{${values.join(',')}}`
}

function saveError(): VisitResult {
  return {
    errors: { form: 'Не удалось сохранить визит. Данные в форме можно отправить ещё раз.' },
  }
}

function editConflict(): VisitResult {
  return {
    errors: { conflict: 'Визит изменился. Откройте актуальную версию, чтобы внести правки.' },
  }
}

async function prepareVisit(
  data: FormData,
  id: string,
  originalLines?: SavedLine[],
  originalMaterials: (typeof visitMaterials.$inferSelect)[] = [],
): Promise<VisitDraft> {
  const db = getDb()
  const errors: VisitErrors = {}
  const dateInput = data.get('date')
  const date = typeof dateInput === 'string' ? parseVisitDate(dateInput) : null
  if (!date) errors.date = 'Введите существующую дату в формате ДД.ММ.ГГГГ.'
  const time = parseVisitTime(data.get('time'))
  if (!time) errors.time = 'Укажите время посещения.'

  const mode = data.get('clientMode')
  const selectedClient = data.get('clientId')
  let clientId: string | null = null
  let newClient: (typeof clients.$inferInsert & { id: string }) | null = null
  if (mode === 'new') {
    const { values, errors: clientErrors } = readClientFields(data)
    Object.assign(errors, clientErrors)
    clientId = crypto.randomUUID()
    newClient = { id: clientId, ...values }
  } else if (mode === 'existing' && isRecordId(selectedClient)) {
    clientId = selectedClient
  } else if (mode !== 'one-off') {
    errors.client = 'Выберите клиента, создайте карточку или отметьте разовый визит.'
  }

  const selectedDefects = new Set(data.getAll('coatingDefect'))
  const coatingDefects = coatingDefectOptions
    .map(([defect]) => defect)
    .filter((defect) => selectedDefects.has(defect))
  const rawCoatingNote = data.get('coatingNote')
  const coatingNote = typeof rawCoatingNote === 'string' ? rawCoatingNote.trim() : ''
  if (selectedDefects.size !== coatingDefects.length) {
    errors.coating = 'Выберите дефекты из списка.'
  } else if (
    (rawCoatingNote !== null && typeof rawCoatingNote !== 'string') ||
    coatingNote.length > maxCoatingNoteLength
  ) {
    errors.coating = 'Введите комментарий до 2000 символов.'
  }

  const serviceIds = data.getAll('serviceId')
  const rawQuantities = data.getAll('quantity')
  const originalPositions = data.getAll('originalPosition')
  const submittedPositions = originalPositions.filter((value) => value !== '')
  const positionsValid =
    !originalLines ||
    (originalPositions.length === serviceIds.length &&
      submittedPositions.every(
        (value) =>
          typeof value === 'string' &&
          /^\d+$/.test(value) &&
          originalLines.some((line) => line.position === Number(value)),
      ) &&
      new Set(submittedPositions.map(Number)).size === submittedPositions.length)
  const quantities = rawQuantities.map((value) =>
    typeof value === 'string' && /^\d{1,3}$/.test(value) ? Number(value) : 0,
  )
  if (
    !positionsValid ||
    !serviceIds.length ||
    !serviceIds.every(isRecordId) ||
    quantities.length !== serviceIds.length ||
    quantities.some((quantity) => quantity < 1)
  ) {
    errors.services =
      'Выберите хотя бы одну услугу и укажите количество от 1 до 999 для каждой строки.'
  }

  const override = readPrice(data, 'override', undefined)
  const tipsInGrosze = readPrice(data, 'tips', 0)
  if (override === null)
    errors.total = 'Введите стоимость от 0 zł, до двух знаков после запятой.'
  if (tipsInGrosze == null)
    errors.tips = 'Введите чаевые от 0 zł, до двух знаков после запятой.'
  const payoutPercent = parsePayoutPercent(data.get('payoutPercent'))
  if (payoutPercent === null)
    errors.percent = 'Введите процент мастера — целое число от 0 до 100.'
  const selectedMaterials = data.has('materials')
    ? readMaterialChoices(data.get('materials'))
    : originalMaterials.map(({ category, position }) => ({
        category,
        originalPosition: position,
        materialKey: undefined,
      }))
  if (!selectedMaterials) errors.materials = 'Проверьте выбранные материалы.'
  if (
    Object.values(errors).some(Boolean) ||
    !date ||
    !time ||
    override === null ||
    tipsInGrosze == null ||
    payoutPercent === null ||
    !selectedMaterials ||
    !serviceIds.every(isRecordId)
  ) {
    return { errors }
  }

  if (clientId && !newClient) {
    const [client] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(eq(clients.id, clientId))
      .limit(1)
    if (!client)
      return {
        errors: { client: 'Карточка недоступна. Выберите клиента заново.' },
      }
  }

  // Новые строки принимают только услуги из каталога, сохранённые строки — свой снимок.
  const catalog = await db
    .select()
    .from(services)
    .where(and(inArray(services.id, serviceIds), isNull(services.archivedAt)))
  const byId = new Map(catalog.map((service) => [service.id, service]))
  const lines: SavedLine[] = []
  let subtotal = 0

  for (const [position, serviceId] of serviceIds.entries()) {
    const original = originalLines?.find(
      (line) =>
        originalPositions[position] !== '' &&
        line.position === Number(originalPositions[position]) &&
        line.serviceId === serviceId,
    )
    const service = original ?? byId.get(serviceId)
    if (!service)
      return {
        errors: { services: 'Одна из услуг недоступна. Выберите её заново.' },
      }
    const quantity = quantities[position]
    const unitPriceInGrosze =
      'unitPriceInGrosze' in service ? service.unitPriceInGrosze : service.priceInGrosze
    subtotal += unitPriceInGrosze * quantity
    lines.push({
      visitId: id,
      serviceId,
      position,
      quantity,
      name: service.name,
      unitPriceInGrosze,
    })
  }

  const totalInGrosze = override ?? subtotal
  if (totalInGrosze > maxPriceInGrosze)
    return { errors: { total: 'Стоимость превышает допустимую сумму.' } }

  // Технология сохраняется только для маникюра и педикюра, которые есть среди услуг.
  const categoryRows = await db
    .select({ category: services.category })
    .from(services)
    .where(inArray(services.id, serviceIds))
  const techniques: Technique[] = []
  for (const category of new Set(categoryRows.map((row) => row.category))) {
    if (!isTechniqueCategory(category)) continue
    const rawName = data.get(`technique.${category}`)
    const name = typeof rawName === 'string' ? rawName.trim() : ''
    const rawNote = data.get(`note.${category}`)
    const note = typeof rawNote === 'string' ? rawNote.trim() : ''
    if (name.length > maxTechniqueNameLength || note.length > maxWorkNoteLength)
      return { errors: { technique: 'Название или заметка технологии слишком длинные.' } }
    if (name || note) techniques.push({ category, name: name || null, note: note || null })
  }

  const requestedKeys = [
    ...new Set(
      selectedMaterials.flatMap(({ materialKey }) =>
        materialKey === undefined ? [] : [materialKey],
      ),
    ),
  ]
  const availableMaterials = requestedKeys.length
    ? await db
        .select({ key: materials.key, name: materials.name, categories: materials.categories })
        .from(materials)
        .where(and(inArray(materials.key, requestedKeys), isNull(materials.archivedAt)))
    : []
  const availableByKey = new Map(availableMaterials.map((material) => [material.key, material]))
  const originalsByPosition = new Map(
    originalMaterials.map((material) => [material.position, material]),
  )
  const materialLines: (typeof visitMaterials.$inferInsert)[] = []
  const seenMaterials = new Set<string>()
  for (const [position, choice] of selectedMaterials.entries()) {
    const original =
      choice.originalPosition === undefined
        ? undefined
        : originalsByPosition.get(choice.originalPosition)
    const available =
      choice.materialKey === undefined ? undefined : availableByKey.get(choice.materialKey)
    const name =
      original?.category === choice.category
        ? original.name
        : available?.categories.includes(choice.category)
          ? available.name
          : undefined
    const key = original?.materialKey ?? choice.materialKey ?? null
    const identity = JSON.stringify([choice.category, key ?? choice.originalPosition])
    if (!name || seenMaterials.has(identity)) {
      return { errors: { materials: 'Один из материалов недоступен. Проверьте выбор.' } }
    }
    seenMaterials.add(identity)
    materialLines.push({
      visitId: id,
      position,
      category: choice.category,
      name,
      materialKey: key,
    })
  }

  return {
    visit: {
      id,
      clientId,
      date: date.toISOString().slice(0, 10),
      time,
      totalInGrosze,
      tipsInGrosze,
      payoutPercent,
      coatingDefects,
      coatingNote: coatingNote || null,
    },
    lines,
    materialLines,
    techniques,
    newClient,
  }
}

export async function createVisit(data: FormData): Promise<VisitResult> {
  await requireSession()
  const submittedId = data.get('visitId')
  if (!isRecordId(submittedId))
    return { errors: { form: 'Откройте форму нового визита заново.' } }

  const id = submittedId
  const db = getDb()
  const existingVisit = async () => {
    const [existing] = await db
      .select({ clientId: visits.clientId })
      .from(visits)
      .where(eq(visits.id, id))
      .limit(1)
    return existing
  }

  try {
    const existing = await existingVisit()
    if (existing) return visitSaved(id, existing.clientId)
  } catch {
    return {
      errors: { form: 'Не удалось проверить сохранение. Попробуйте ещё раз.' },
    }
  }

  try {
    const draft = await prepareVisit(data, id)
    if (draft.errors) return { errors: draft.errors }
    const { visit, lines, materialLines, techniques, newClient } = draft
    const insertVisit = db.insert(visits).values(visit)
    const insertLines = db.insert(visitServices).values(lines)
    const insertTechniques = techniques.length
      ? [
          db
            .insert(visitTechniques)
            .values(techniques.map((technique) => ({ visitId: id, ...technique }))),
        ]
      : []
    await db.batch([
      ...(newClient ? [db.insert(clients).values(newClient)] : []),
      insertVisit,
      insertLines,
      ...insertTechniques,
      ...(materialLines.length ? [db.insert(visitMaterials).values(materialLines)] : []),
    ] as unknown as Parameters<typeof db.batch>[0])
    return visitSaved(id, visit.clientId)
  } catch {
    try {
      const existing = await existingVisit()
      if (existing) return visitSaved(id, existing.clientId)
    } catch {
      // The next submission checks the same identifier before writing.
    }
    return saveError()
  }
}

export async function updateVisit(
  id: string,
  revision: number,
  data: FormData,
): Promise<VisitResult> {
  await requireSession()
  if (
    !isRecordId(id) ||
    !Number.isInteger(revision) ||
    revision < 0 ||
    revision > 2_147_483_647
  ) {
    return { errors: { form: 'Откройте форму редактирования заново.' } }
  }

  const db = getDb()
  try {
    const [existing] = await db
      .select({ clientId: visits.clientId, revision: visits.revision })
      .from(visits)
      .where(eq(visits.id, id))
      .limit(1)
    if (!existing || existing.revision !== revision) return editConflict()

    const [originalLines, originalMaterials] = await Promise.all([
      db.select().from(visitServices).where(eq(visitServices.visitId, id)),
      db
        .select()
        .from(visitMaterials)
        .where(eq(visitMaterials.visitId, id))
        .orderBy(visitMaterials.position),
    ])
    const draft = await prepareVisit(data, id, originalLines, originalMaterials)
    if (draft.errors) return { errors: draft.errors }
    const { visit, lines, materialLines, techniques, newClient } = draft
    const techniqueRows = sql.join(
      techniques.map(
        (row) => sql`(${row.category}::text, ${row.name}::text, ${row.note}::text)`,
      ),
      sql`, `,
    )
    // Типы услуг, которых больше нет в посещении, теряют технологию; остальные обновляются.
    const writtenTechniques = techniques.length
      ? sql`,
      written_techniques as (
        insert into ${visitTechniques} (visit_id, category, name, note)
        select updated_visit.id, item.category, item.name, item.note
        from updated_visit cross join (values ${techniqueRows}) as item(category, name, note)
        on conflict (visit_id, category) do update
        set name = excluded.name, note = excluded.note
      )`
      : sql``
    const serviceRows = sql.join(
      lines.map(
        (row) =>
          sql`(${row.position}::integer, ${row.serviceId}::uuid, ${row.name}::text, ${row.unitPriceInGrosze}::integer, ${row.quantity}::integer)`,
      ),
      sql`, `,
    )

    // Eligible locks the expected revision. The writes only consume its result
    // and deletion touches only positions excluded from the upsert.
    const result = await db.execute<{ id: string }>(sql`
      with eligible as (
        select id from ${visits}
        where id = ${id}::uuid and revision = ${revision}
        for update
      ),
      added_client as (
        insert into ${clients} (id, name, note)
        select ${newClient?.id ?? null}::uuid, ${newClient?.name ?? null}::text, ${newClient?.note ?? null}::text
        from eligible
        where ${Boolean(newClient)}::boolean
        returning id
      ),
      updated_visit as (
        update ${visits}
        set client_id = case when ${Boolean(newClient)}::boolean
              then (select id from added_client) else ${visit.clientId}::uuid end,
            date = ${visit.date}::date,
            visit_time = ${visit.time}::time,
            total_in_grosze = ${visit.totalInGrosze},
            tips_in_grosze = ${visit.tipsInGrosze},
            payout_percent = ${visit.payoutPercent},
            coating_defects = ${textArray(visit.coatingDefects)}::text[],
            coating_note = ${visit.coatingNote}::text,
            revision = revision + 1
        where id = (select id from eligible) and revision = ${revision}
        returning id
      ),
      removed_lines as (
        delete from ${visitServices}
        where visit_id = (select id from updated_visit) and position >= ${lines.length}
      ),
      written_lines as (
        insert into ${visitServices} (visit_id, position, service_id, name, unit_price_in_grosze, quantity)
        select updated_visit.id, item.position, item.service_id, item.name, item.unit_price_in_grosze, item.quantity
        from updated_visit cross join (values ${serviceRows}) as item(position, service_id, name, unit_price_in_grosze, quantity)
        on conflict (visit_id, position) do update
        set service_id = excluded.service_id, name = excluded.name,
            unit_price_in_grosze = excluded.unit_price_in_grosze, quantity = excluded.quantity
      ),
      removed_techniques as (
        delete from ${visitTechniques}
        where visit_id = (select id from updated_visit)
          and not (category = any(${textArray(techniques.map((row) => row.category))}::text[]))
      )${writtenTechniques},
      material_input as (
        select position, category, name, "materialKey" as material_key
        from jsonb_to_recordset(${JSON.stringify(materialLines)}::jsonb)
          as item(position integer, category text, name text, "materialKey" text)
      ),
      removed_materials as (
        delete from ${visitMaterials}
        where visit_id = (select id from updated_visit) and position >= ${materialLines.length}
      ),
      written_materials as (
        insert into ${visitMaterials} (visit_id, position, category, name, material_key)
        select updated_visit.id, item.position, item.category, item.name, item.material_key
        from material_input as item cross join updated_visit
        on conflict (visit_id, position) do update
        set category = excluded.category, name = excluded.name, material_key = excluded.material_key
      )
      select id from updated_visit
    `)
    if (result.rows.length === 0) return editConflict()

    return visitSaved(id, existing.clientId, visit.clientId)
  } catch {
    return saveError()
  }
}

export async function deleteVisit(id: string, revision: number): Promise<VisitResult> {
  await requireSession()
  if (
    !isRecordId(id) ||
    !Number.isInteger(revision) ||
    revision < 0 ||
    revision > 2_147_483_647
  ) {
    return { errors: { form: 'Откройте подробности визита заново.' } }
  }

  try {
    const db = getDb()
    const [deleted] = await db
      .delete(visits)
      .where(and(eq(visits.id, id), eq(visits.revision, revision)))
      .returning({ clientId: visits.clientId })

    if (deleted) return visitSaved(id, deleted.clientId)

    const [existing] = await db.select({ id: visits.id }).from(visits).where(eq(visits.id, id))
    if (existing) {
      return {
        errors: {
          conflict: 'Визит изменился. Откройте актуальные подробности перед удалением.',
        },
      }
    }

    return visitSaved(id)
  } catch {
    return { errors: { form: 'Не удалось подтвердить удаление визита. Попробуйте ещё раз.' } }
  }
}
