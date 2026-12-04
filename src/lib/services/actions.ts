'use server'

import { and, eq, isNull } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { services } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isRecordId } from '@/lib/workspace/id'
import {
  isServiceCategory,
  maxServiceNameLength,
  parseServicePrice,
  type ServiceCategory,
} from './catalog'

export type ServiceErrors = Partial<Record<'name' | 'category' | 'price' | 'form', string>>

type ServiceValues = { name: string; category: ServiceCategory; priceInGrosze: number }

function readService(
  formData: FormData,
): { values: ServiceValues; errors?: never } | { errors: ServiceErrors } {
  const rawName = formData.get('name')
  const name = typeof rawName === 'string' ? rawName.trim() : ''
  const rawCategory = formData.get('category')
  const category = isServiceCategory(rawCategory) ? rawCategory : null
  const rawPrice = formData.get('price')
  const priceInGrosze = typeof rawPrice === 'string' ? parseServicePrice(rawPrice) : null
  const errors: ServiceErrors = {}

  if (!name) errors.name = 'Введите название услуги.'
  else if (name.length > maxServiceNameLength) errors.name = 'Название слишком длинное.'
  if (category === null) errors.category = 'Выберите категорию.'
  if (priceInGrosze === null)
    errors.price = 'Введите цену от 0 zł, до двух знаков после запятой.'

  if (errors.name || category === null || priceInGrosze === null) return { errors }
  return { values: { name, category, priceInGrosze } }
}

export async function createService(formData: FormData) {
  await requireSession()
  const result = readService(formData)
  if (result.errors) return { errors: result.errors }

  try {
    await db.insert(services).values(result.values)
  } catch {
    return { errors: { form: 'Не удалось сохранить услугу. Попробуйте ещё раз.' } }
  }

  revalidatePath('/services')
  return { category: result.values.category }
}

/** Исправляет услугу. Новая цена действует только для новых строк посещений. */
export async function updateService(id: string, formData: FormData) {
  await requireSession()
  if (!isRecordId(id)) return { errors: { form: 'Услуга не найдена.' } }
  const result = readService(formData)
  if (result.errors) return { errors: result.errors }

  try {
    const [saved] = await db
      .update(services)
      .set(result.values)
      .where(and(eq(services.id, id), isNull(services.archivedAt)))
      .returning({ category: services.category })
    if (!saved)
      return { errors: { form: 'Услуга не найдена. Возможно, её уже убрали из каталога.' } }
    revalidatePath('/services')
    return { category: saved.category }
  } catch {
    return { errors: { form: 'Не удалось сохранить услугу. Попробуйте ещё раз.' } }
  }
}

/** Убирает услугу из каталога. Сохранённые посещения хранят её название и цену. */
export async function archiveService(id: string): Promise<{ error?: string }> {
  await requireSession()
  if (!isRecordId(id)) return { error: 'Услуга не найдена.' }

  try {
    const [archived] = await db
      .update(services)
      .set({ archivedAt: new Date() })
      .where(and(eq(services.id, id), isNull(services.archivedAt)))
      .returning({ id: services.id })
    if (!archived) return { error: 'Услуга уже убрана из каталога.' }
  } catch {
    return { error: 'Не удалось убрать услугу. Попробуйте ещё раз.' }
  }

  revalidatePath('/services')
  return {}
}
