'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { settings } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { parsePayoutPercent } from '@/lib/payouts/percent'

export type SettingsErrors = Partial<Record<'percent' | 'form', string>>

/** Меняет процент по умолчанию. Сохранённые посещения сохраняют свой процент. */
export async function updatePayoutPercent(
  data: FormData,
): Promise<{ errors?: SettingsErrors }> {
  await requireSession()
  const payoutPercent = parsePayoutPercent(data.get('payoutPercent'))
  if (payoutPercent === null)
    return { errors: { percent: 'Введите процент — целое число от 0 до 100.' } }

  try {
    await db
      .insert(settings)
      .values({ id: 1, payoutPercent })
      .onConflictDoUpdate({ target: settings.id, set: { payoutPercent } })
  } catch {
    return { errors: { form: 'Не удалось сохранить процент. Попробуйте ещё раз.' } }
  }

  revalidatePath('/', 'layout')
  return {}
}
