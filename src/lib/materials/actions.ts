'use server'

import { and, eq, isNull } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { materials } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import {
  isMaterialCategory,
  isMaterialKey,
  maxMaterialNameLength,
  maxMaterialNoteLength,
  normalizeMaterialName,
} from '@/lib/visits/materials'

export type MaterialErrors = Partial<Record<'name' | 'categories' | 'note' | 'form', string>>

function refreshMaterialCatalog() {
  revalidatePath('/materials')
  revalidatePath('/materials/view')
  revalidatePath('/visits/new')
  revalidatePath('/visits/[id]/edit', 'page')
}

export async function saveMaterial(
  key: string | null,
  formData: FormData,
): Promise<{ errors?: MaterialErrors }> {
  await requireSession()
  if (key !== null && !isMaterialKey(key)) return { errors: { form: 'Материал не найден.' } }

  const rawName = formData.get('name')
  const name = typeof rawName === 'string' ? rawName.trim() : ''
  const categories = [...new Set(formData.getAll('category'))]
  const rawNote = formData.get('note')
  const note = typeof rawNote === 'string' ? rawNote.trim() : undefined
  const errors: MaterialErrors = {}
  if (!name || name.includes('\0')) errors.name = 'Введите название материала.'
  else if (name.length > maxMaterialNameLength) errors.name = 'Название слишком длинное.'
  if (categories.length === 0 || !categories.every(isMaterialCategory))
    errors.categories = 'Выберите хотя бы одну категорию.'
  if (
    (rawNote !== null && typeof rawNote !== 'string') ||
    (note && (note.length > maxMaterialNoteLength || note.includes('\0')))
  )
    errors.note = 'Проверьте комментарий. Он должен содержать не больше 2000 символов.'
  if (Object.keys(errors).length || !categories.every(isMaterialCategory)) return { errors }

  const values = {
    name,
    categories,
    normalizedName: normalizeMaterialName(name),
    note: note === '' ? null : note,
  }
  try {
    const [saved] =
      key === null
        ? await db
            .insert(materials)
            .values({ ...values, key: crypto.randomUUID() })
            .onConflictDoNothing()
            .returning({ key: materials.key })
        : await db
            .update(materials)
            .set(values)
            .where(and(eq(materials.key, key), isNull(materials.archivedAt)))
            .returning({ key: materials.key })
    if (!saved)
      return {
        errors:
          key === null
            ? { name: 'Материал с таким названием уже есть.' }
            : { form: 'Материал не найден. Возможно, его уже убрали из каталога.' },
      }
  } catch (error) {
    if (
      error instanceof Error &&
      error.cause &&
      typeof error.cause === 'object' &&
      'code' in error.cause &&
      error.cause.code === '23505'
    ) {
      return { errors: { name: 'Материал с таким названием уже есть.' } }
    }
    return { errors: { form: 'Не удалось сохранить материал. Попробуйте ещё раз.' } }
  }
  refreshMaterialCatalog()
  return {}
}

export async function archiveMaterial(key: string): Promise<{ error?: string }> {
  await requireSession()
  if (!isMaterialKey(key)) return { error: 'Материал не найден.' }
  try {
    const [archived] = await db
      .update(materials)
      .set({ archivedAt: new Date() })
      .where(and(eq(materials.key, key), isNull(materials.archivedAt)))
      .returning({ key: materials.key })
    if (!archived) return { error: 'Материал уже убрали из каталога.' }
  } catch {
    return { error: 'Не удалось убрать материал. Попробуйте ещё раз.' }
  }
  refreshMaterialCatalog()
  return {}
}
