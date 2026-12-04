import { neon } from '@neondatabase/serverless'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

// Сначала таблица пользователей, затем таблицы с внешними ключами на неё.
const tables = ['auth_user', 'auth_account', 'auth_session', 'auth_verification_token'] as const
const url = process.env.DATABASE_URL?.trim()
if (!url) throw new Error('В .env.local требуется DATABASE_URL')

try {
  const query = neon(url)
  const rows = await query.transaction(
    tables.map((table) => query.query(`select * from ${table}`)),
    {
      isolationLevel: 'RepeatableRead',
      readOnly: true,
    },
  )
  const takenAt = new Date().toISOString()
  const output = join('backups', `auth-${takenAt.replace(/[:.]/g, '-')}.json`)
  await mkdir('backups', { recursive: true, mode: 0o700 })
  await writeFile(
    output,
    JSON.stringify(
      { takenAt, tables: Object.fromEntries(tables.map((table, i) => [table, rows[i]])) },
      null,
      2,
    ),
    { mode: 0o600, flag: 'wx' },
  )
  console.log(`Копия сохранена в ${output}`)
} catch {
  console.error('Не удалось создать резервную копию таблиц Auth.js.')
  process.exitCode = 1
}
