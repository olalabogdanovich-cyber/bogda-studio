import { config } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

config({ path: '.env.local', quiet: true })

// Генерации SQL достаточно схемы. Для DDL используется прямое соединение.
const url = process.env.DATABASE_URL_UNPOOLED?.trim()

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  casing: 'snake_case',
  ...(url ? { dbCredentials: { url } } : {}),
})
