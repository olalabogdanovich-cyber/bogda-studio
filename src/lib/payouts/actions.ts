'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { employerPayouts } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { parseServicePrice } from '@/lib/services/catalog'
import { parseVisitDate } from '@/lib/workspace/date'
import { isRecordId } from '@/lib/workspace/id'

export type PayoutErrors = Partial<Record<'amount' | 'date' | 'note' | 'form', string>>
type PayoutResult = { saved: true; errors?: never } | { errors: PayoutErrors }

function readPayout(data: FormData) {
  const rawAmount = data.get('amount')
  const amountInGrosze = typeof rawAmount === 'string' ? parseServicePrice(rawAmount) : null
  const dateInput = data.get('date')
  const date = typeof dateInput === 'string' ? parseVisitDate(dateInput) : null
  const rawNote = data.get('note')
  const note = typeof rawNote === 'string' ? rawNote.trim() : ''

  const errors: PayoutErrors = {}
  if (amountInGrosze === null || amountInGrosze <= 0) {
    errors.amount = 'Введите сумму больше 0 zł, до двух знаков после запятой.'
  }
  if (!date) errors.date = 'Введите существующую дату в формате ДД.ММ.ГГГГ.'
  if (note.length > 2000) errors.note = 'Заметка слишком длинная.'

  if (amountInGrosze === null || amountInGrosze <= 0 || !date || errors.note) {
    return { errors }
  }

  return {
    values: {
      amountInGrosze,
      receivedDate: date.toISOString().slice(0, 10),
      note: note || null,
    },
  }
}

function payoutsChanged() {
  revalidatePath('/payouts')
  revalidatePath('/payouts/history')
  revalidatePath('/')
}

export async function createPayout(id: string, data: FormData): Promise<PayoutResult> {
  await requireSession()
  if (!isRecordId(id)) return { errors: { form: 'Откройте форму новой выплаты заново.' } }

  const result = readPayout(data)
  if (result.errors) return { errors: result.errors }

  try {
    // Повторная отправка той же формы не создаёт дубликат: id выдаётся при открытии формы.
    await db
      .insert(employerPayouts)
      .values({ id, ...result.values })
      .onConflictDoNothing({ target: employerPayouts.id })
    const [saved] = await db
      .select({ id: employerPayouts.id })
      .from(employerPayouts)
      .where(eq(employerPayouts.id, id))
      .limit(1)
    if (!saved)
      return { errors: { form: 'Не удалось подтвердить сохранение. Попробуйте ещё раз.' } }
  } catch {
    return { errors: { form: 'Не удалось сохранить выплату. Попробуйте ещё раз.' } }
  }

  payoutsChanged()
  return { saved: true }
}

export async function updatePayout(id: string, data: FormData): Promise<PayoutResult> {
  await requireSession()
  if (!isRecordId(id)) return { errors: { form: 'Выплата не найдена.' } }

  const result = readPayout(data)
  if (result.errors) return { errors: result.errors }

  try {
    const [saved] = await db
      .update(employerPayouts)
      .set(result.values)
      .where(eq(employerPayouts.id, id))
      .returning({ id: employerPayouts.id })
    if (!saved) return { errors: { form: 'Выплата не найдена.' } }
  } catch {
    return { errors: { form: 'Не удалось сохранить изменения. Попробуйте ещё раз.' } }
  }

  payoutsChanged()
  return { saved: true }
}

/** Удаляет ошибочную выплату. Сводка месяца пересчитывается из оставшихся записей. */
export async function deletePayout(id: string): Promise<{ error?: string }> {
  await requireSession()
  if (!isRecordId(id)) return { error: 'Выплата не найдена.' }

  try {
    const [deleted] = await db
      .delete(employerPayouts)
      .where(eq(employerPayouts.id, id))
      .returning({ id: employerPayouts.id })
    if (!deleted) return { error: 'Выплата уже удалена.' }
  } catch {
    return { error: 'Не удалось удалить выплату. Попробуйте ещё раз.' }
  }

  payoutsChanged()
  return {}
}
