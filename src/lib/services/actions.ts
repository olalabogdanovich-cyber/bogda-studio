'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { services } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { isServiceCategory, maxServiceNameLength, parseServicePrice } from './catalog'

type ServiceErrors = Partial<Record<'name' | 'category' | 'price' | 'form', string>>

export async function createService(formData: FormData) {
  await requireSession()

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

  try {
    await db.insert(services).values({ name, category, priceInGrosze })
  } catch {
    errors.form = 'Не удалось сохранить услугу. Попробуйте ещё раз.'
    return { errors }
  }

  revalidatePath('/services')
  return { category }
}
