'use server'

import { and, eq, isNull } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { techniques } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import {
  isTechniqueCategory,
  maxTechniqueNameLength,
  type TechniqueCategory,
} from '@/lib/visits/technique'
import { isRecordId } from '@/lib/workspace/id'

export type TechniqueErrors = Partial<Record<'name' | 'category' | 'form', string>>
type TechniqueResult =
  { category: TechniqueCategory; errors?: never } | { errors: TechniqueErrors }

function readTechnique(data: FormData) {
  const rawName = data.get('name')
  const name = typeof rawName === 'string' ? rawName.trim() : ''
  const rawCategory = data.get('category')
  const category = isTechniqueCategory(rawCategory) ? rawCategory : null
  const errors: TechniqueErrors = {}
  if (!name) errors.name = 'Введите название, например «База + топ».'
  else if (name.length > maxTechniqueNameLength) errors.name = 'Название слишком длинное.'
  if (!category) errors.category = 'Выберите маникюр или педикюр.'
  if (errors.name || !category) return { errors }
  return { values: { name, category } }
}

function techniquesChanged() {
  revalidatePath('/techniques')
  revalidatePath('/visits/new')
}

export async function createTechnique(data: FormData): Promise<TechniqueResult> {
  await requireSession()
  const result = readTechnique(data)
  if (result.errors) return { errors: result.errors }
  try {
    await db.insert(techniques).values(result.values)
  } catch {
    return { errors: { form: 'Не удалось сохранить технологию. Попробуйте ещё раз.' } }
  }
  techniquesChanged()
  return { category: result.values.category }
}

/** Переименование не меняет посещения: они хранят снимок названия. */
export async function updateTechnique(id: string, data: FormData): Promise<TechniqueResult> {
  await requireSession()
  if (!isRecordId(id)) return { errors: { form: 'Технология не найдена.' } }
  const result = readTechnique(data)
  if (result.errors) return { errors: result.errors }
  try {
    const [saved] = await db
      .update(techniques)
      .set(result.values)
      .where(and(eq(techniques.id, id), isNull(techniques.archivedAt)))
      .returning({ id: techniques.id })
    if (!saved) return { errors: { form: 'Технология не найдена.' } }
  } catch {
    return { errors: { form: 'Не удалось сохранить технологию. Попробуйте ещё раз.' } }
  }
  techniquesChanged()
  return { category: result.values.category }
}

/** Убирает технологию из списка. Посещения сохраняют её название. */
export async function archiveTechnique(id: string): Promise<{ error?: string }> {
  await requireSession()
  if (!isRecordId(id)) return { error: 'Технология не найдена.' }
  try {
    const [archived] = await db
      .update(techniques)
      .set({ archivedAt: new Date() })
      .where(and(eq(techniques.id, id), isNull(techniques.archivedAt)))
      .returning({ id: techniques.id })
    if (!archived) return { error: 'Технология уже убрана из списка.' }
  } catch {
    return { error: 'Не удалось убрать технологию. Попробуйте ещё раз.' }
  }
  techniquesChanged()
  return {}
}
