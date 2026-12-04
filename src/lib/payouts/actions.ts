'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { employerPayouts } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { parseServicePrice } from '@/lib/services/catalog'
import { parseVisitDate } from '@/lib/workspace/date'
import { isRecordId } from '@/lib/workspace/id'
import { isPayoutMonth } from './month'

export type PayoutErrors = Partial<
  Record<'amount' | 'date' | 'month' | 'note' | 'form', string>
>
type PayoutResult = { month: string; errors?: never } | { errors: PayoutErrors }

function readPayout(data: FormData) {
  const rawAmount = data.get('amount')
  const amountInGrosze = typeof rawAmount === 'string' ? parseServicePrice(rawAmount) : null
  const dateInput = data.get('date')
  const date = typeof dateInput === 'string' ? parseVisitDate(dateInput) : null
  const monthInput = data.get('month')
  const month = isPayoutMonth(monthInput) ? monthInput : null
  const rawNote = data.get('note')
  const note = typeof rawNote === 'string' ? rawNote.trim() : ''

  const errors: PayoutErrors = {}
  if (amountInGrosze === null || amountInGrosze <= 0) {
    errors.amount = 'Введи сумму больше 0 zł, до двух знаков после запятой.'
  }
  if (!date) errors.date = 'Введи существующую дату в формате ДД.ММ.ГГГГ.'
  if (!month) errors.month = 'Выбери месяц и введи год четырьмя цифрами.'
  if (note.length > 2000) errors.note = 'Заметка слишком длинная.'

  if (amountInGrosze === null || amountInGrosze <= 0 || !date || !month || errors.note) {
    return { errors }
  }

  return {
    values: {
      amountInGrosze,
      receivedDate: date.toISOString().slice(0, 10),
      periodStart: `${month}-01`,
      note: note || null,
    },
  }
}

export async function createPayout(id: string, data: FormData): Promise<PayoutResult> {
  await requireSession()
  if (!isRecordId(id)) return { errors: { form: 'Открой форму новой выплаты заново.' } }

  const result = readPayout(data)
  if (result.errors) return { errors: result.errors }

  try {
    const [inserted] = await db
      .insert(employerPayouts)
      .values({ id, ...result.values })
      .onConflictDoNothing({ target: employerPayouts.id })
      .returning({ periodStart: employerPayouts.periodStart })

    if (inserted) {
      revalidatePath('/payouts')
      return { month: inserted.periodStart.slice(0, 7) }
    }

    const [existing] = await db
      .select({ periodStart: employerPayouts.periodStart })
      .from(employerPayouts)
      .where(eq(employerPayouts.id, id))
      .limit(1)
    if (existing) {
      revalidatePath('/payouts')
      return { month: existing.periodStart.slice(0, 7) }
    }
  } catch {
    return { errors: { form: 'Не удалось сохранить выплату. Попробуй ещё раз.' } }
  }

  return { errors: { form: 'Не удалось подтвердить сохранение. Попробуй ещё раз.' } }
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
      .returning({ periodStart: employerPayouts.periodStart })
    if (!saved) return { errors: { form: 'Выплата не найдена.' } }
    revalidatePath('/payouts')
    return { month: saved.periodStart.slice(0, 7) }
  } catch {
    return { errors: { form: 'Не удалось сохранить изменения. Попробуй ещё раз.' } }
  }
}
