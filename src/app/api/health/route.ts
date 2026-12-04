import { sql } from 'drizzle-orm'
import { db } from '@/db'

export const dynamic = 'force-dynamic'

const required = [
  'DATABASE_URL',
  'AUTH_SECRET',
  'AUTH_GOOGLE_ID',
  'AUTH_GOOGLE_SECRET',
  'ALLOWED_EMAILS',
] as const

export async function GET() {
  const env = Object.fromEntries(
    required.map((key) => [key, Boolean(process.env[key]?.trim())]),
  )
  let database = false

  if (env.DATABASE_URL) {
    try {
      await db.execute(sql`select 1`)
      database = true
    } catch {
      // Сообщения драйвера могут содержать конфиденциальную конфигурацию.
    }
  }

  const ok = database && Object.values(env).every(Boolean)
  return Response.json({ ok, env, database }, { status: ok ? 200 : 503 })
}
