import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { settings } from '@/db/schema'
import { requireSession } from '@/lib/auth/require-session'
import { defaultPayoutPercent } from '@/lib/payouts/percent'

/** Процент мастера по умолчанию. Пока его не меняли, действует 40%. */
export async function getPayoutPercent() {
  await requireSession()
  try {
    const [row] = await db
      .select({ payoutPercent: settings.payoutPercent })
      .from(settings)
      .where(eq(settings.id, 1))
      .limit(1)
    return row?.payoutPercent ?? defaultPayoutPercent
  } catch {
    return defaultPayoutPercent
  }
}
