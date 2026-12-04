'use server'

import { eq, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db, getDb } from '@/db'
import { clients, visits } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isRecordId } from '@/lib/workspace/id'
import { readClientFields } from './fields'

export type ClientErrors = Partial<Record<'clientName' | 'clientNote' | 'form', string>>

export async function createClient(
  data: FormData,
): Promise<{ id: string; errors?: never } | { errors: ClientErrors }> {
  await requireSession()
  const { values, errors } = readClientFields(data)
  if (errors.clientName || errors.clientNote) return { errors }

  const id = crypto.randomUUID()
  try {
    await db.insert(clients).values({ id, ...values })
  } catch {
    return { errors: { ...errors, form: 'Не удалось сохранить карточку. Попробуйте ещё раз.' } }
  }

  revalidatePath('/clients')
  revalidatePath('/')
  return { id }
}

export async function updateClient(
  id: string,
  data: FormData,
): Promise<{ id: string; errors?: never } | { errors: ClientErrors }> {
  await requireSession()
  if (!isRecordId(id)) return { errors: { form: 'Карточка не найдена.' } }
  const { values, errors } = readClientFields(data)
  if (errors.clientName || errors.clientNote) return { errors }

  try {
    const [saved] = await db
      .update(clients)
      .set(values)
      .where(eq(clients.id, id))
      .returning({ id: clients.id })
    if (!saved) return { errors: { form: 'Карточка не найдена. Возможно, её уже удалили.' } }
  } catch {
    return { errors: { form: 'Не удалось сохранить карточку. Попробуйте ещё раз.' } }
  }

  revalidatePath('/', 'layout')
  return { id }
}

/**
 * Удаляет карточку. Её посещения остаются в истории и в начислениях как разовые:
 * client_id обнуляется в той же транзакции, ревизия визита растёт, чтобы открытая
 * форма исправления не вернула удалённую карточку.
 */
export async function deleteClient(id: string): Promise<{ error?: string }> {
  await requireSession()
  if (!isRecordId(id)) return { error: 'Карточка не найдена.' }

  try {
    const transaction = getDb()
    const [, deleted] = await transaction.batch([
      transaction
        .update(visits)
        .set({ clientId: null, revision: sql`${visits.revision} + 1` })
        .where(eq(visits.clientId, id)),
      transaction.delete(clients).where(eq(clients.id, id)).returning({ id: clients.id }),
    ])
    if (!deleted.length) return { error: 'Карточка уже удалена.' }
  } catch {
    return { error: 'Не удалось удалить карточку. Попробуйте ещё раз.' }
  }

  revalidatePath('/', 'layout')
  return {}
}
