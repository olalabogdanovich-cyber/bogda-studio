'use server'

import { eq, inArray } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getDb } from '@/db'
import { clients, services, visits, visitServices } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { readClientFields } from '@/lib/clients/fields'
import { maxPriceInGrosze, parseServicePrice } from '@/lib/services/catalog'
import { parseVisitDate } from '@/lib/workspace/date'
import { isRecordId } from '@/lib/workspace/id'

export type VisitErrors = Partial<
  Record<
    'date' | 'client' | 'clientName' | 'clientNote' | 'services' | 'total' | 'tips' | 'form',
    string
  >
>

function readPrice(data: FormData, key: string, emptyValue: number | undefined) {
  const value = data.get(key)
  if (typeof value !== 'string') return null
  return value.trim() ? parseServicePrice(value) : emptyValue
}

export async function createVisit(
  data: FormData,
): Promise<{ id: string; errors?: never } | { errors: VisitErrors }> {
  await requireSession()
  const submittedId = data.get('visitId')
  if (!isRecordId(submittedId))
    return { errors: { form: 'Открой форму нового визита заново.' } }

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

  function saved(clientId: string | null) {
    revalidatePath('/')
    revalidatePath('/visits')
    if (clientId) {
      revalidatePath('/clients')
      revalidatePath(`/clients/${clientId}`)
    }
    return { id }
  }

  try {
    const existing = await existingVisit()
    if (existing) return saved(existing.clientId)
  } catch {
    return {
      errors: { form: 'Не удалось проверить сохранение. Попробуй ещё раз.' },
    }
  }

  const errors: VisitErrors = {}
  const dateInput = data.get('date')
  const date = typeof dateInput === 'string' ? parseVisitDate(dateInput) : null
  if (!date) errors.date = 'Введи существующую дату в формате ДД.ММ.ГГГГ.'

  const mode = data.get('clientMode')
  const selectedClient = data.get('clientId')
  let clientId: string | null = null
  let newClient: typeof clients.$inferInsert | null = null
  if (mode === 'new') {
    const { values, errors: clientErrors } = readClientFields(data)
    Object.assign(errors, clientErrors)
    clientId = crypto.randomUUID()
    newClient = { id: clientId, ...values }
  } else if (mode === 'existing' && isRecordId(selectedClient)) {
    clientId = selectedClient
  } else if (mode !== 'one-off') {
    errors.client = 'Выбери клиентку, создай карточку или отметь разовый визит.'
  }

  const serviceIds = data.getAll('serviceId')
  const rawQuantities = data.getAll('quantity')
  const quantities = rawQuantities.map((value) =>
    typeof value === 'string' && /^\d{1,3}$/.test(value) ? Number(value) : 0,
  )
  if (
    !serviceIds.length ||
    !serviceIds.every(isRecordId) ||
    quantities.length !== serviceIds.length ||
    quantities.some((quantity) => quantity < 1)
  ) {
    errors.services =
      'Выбери хотя бы одну услугу и укажи количество от 1 до 999 для каждой строки.'
  }

  const override = readPrice(data, 'override', undefined)
  const tipsInGrosze = readPrice(data, 'tips', 0)
  if (override === null) errors.total = 'Введи стоимость от 0 zł, до двух знаков после запятой.'
  if (tipsInGrosze == null) errors.tips = 'Введи чаевые от 0 zł, до двух знаков после запятой.'
  if (
    Object.values(errors).some(Boolean) ||
    !date ||
    override === null ||
    tipsInGrosze == null ||
    !serviceIds.every(isRecordId)
  ) {
    return { errors }
  }

  try {
    if (clientId && !newClient) {
      const [client] = await db
        .select({ id: clients.id })
        .from(clients)
        .where(eq(clients.id, clientId))
        .limit(1)
      if (!client)
        return {
          errors: { client: 'Карточка недоступна. Выбери клиентку заново.' },
        }
    }

    const catalog = await db.select().from(services).where(inArray(services.id, serviceIds))
    const byId = new Map(catalog.map((service) => [service.id, service]))
    const lines: (typeof visitServices.$inferInsert)[] = []
    let subtotal = 0

    for (const [position, serviceId] of serviceIds.entries()) {
      const service = byId.get(serviceId)
      if (!service)
        return {
          errors: { services: 'Одна из услуг недоступна. Выбери её заново.' },
        }
      const quantity = quantities[position]
      subtotal += service.priceInGrosze * quantity
      lines.push({
        visitId: id,
        serviceId,
        position,
        quantity,
        name: service.name,
        unitPriceInGrosze: service.priceInGrosze,
      })
    }

    const totalInGrosze = override ?? subtotal
    if (totalInGrosze > maxPriceInGrosze)
      return { errors: { total: 'Стоимость превышает допустимую сумму.' } }

    const insertVisit = db.insert(visits).values({
      id,
      clientId,
      date: date.toISOString().slice(0, 10),
      totalInGrosze,
      tipsInGrosze,
    })
    const insertLines = db.insert(visitServices).values(lines)

    await db.batch(
      newClient
        ? [db.insert(clients).values(newClient), insertVisit, insertLines]
        : [insertVisit, insertLines],
    )
  } catch {
    try {
      const existing = await existingVisit()
      if (existing) return saved(existing.clientId)
    } catch {
      // The next submission checks the same identifier before writing.
    }
    return {
      errors: {
        form: 'Не удалось сохранить визит. Данные в форме можно отправить ещё раз.',
      },
    }
  }

  return saved(clientId)
}
