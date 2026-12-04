'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { clients } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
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
  return { id }
}
