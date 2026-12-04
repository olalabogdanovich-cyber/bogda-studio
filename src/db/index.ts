import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

type Db = ReturnType<typeof drizzle<typeof schema>>
let instance: Db | undefined

function connectionString(): string {
  const value = process.env.DATABASE_URL?.trim()
  if (!value) throw new Error('DATABASE_URL не задан')
  if (!/^postgres(ql)?:\/\//.test(value)) throw new Error('Ожидается URL подключения Postgres')
  return value
}

// Инициализация при первом запросе позволяет собирать приложение без подключения.
export function getDb(): Db {
  instance ??= drizzle(neon(connectionString()), { schema, casing: 'snake_case' })
  return instance
}

export const db = new Proxy({} as Db, {
  get(_target, prop) {
    const client = getDb()
    const value = Reflect.get(client, prop, client)
    return typeof value === 'function' ? value.bind(client) : value
  },
  getPrototypeOf() {
    return Object.getPrototypeOf(getDb())
  },
  has(_target, prop) {
    return prop in getDb()
  },
})
