// Имена столбцов в Postgres используют snake_case. Ключи OAuth сохраняют имена Auth.js.
import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import type { AdapterAccountType } from 'next-auth/adapters'
import { maxClientNameLength, maxClientNoteLength } from '../lib/clients/fields'
import { defaultPayoutPercent } from '../lib/payouts/percent'
import { maxServiceNameLength, type ServiceCategory } from '../lib/services/catalog'
import type { CoatingDefect } from '../lib/visits/coating'
import { maxMaterialNameLength, type MaterialCategory } from '../lib/visits/materials'
import {
  maxTechniqueNameLength,
  maxWorkNoteLength,
  type TechniqueCategory,
} from '../lib/visits/technique'

export const authUsers = pgTable('auth_user', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: timestamp('email_verified', { withTimezone: true }),
  image: text('image'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const authAccounts = pgTable(
  'auth_account',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    type: text('type').$type<AdapterAccountType>().notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('provider_account_id').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })],
)

export const authSessions = pgTable('auth_session', {
  sessionToken: text('session_token').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { withTimezone: true }).notNull(),
})

export const authVerificationTokens = pgTable(
  'auth_verification_token',
  {
    identifier: text('identifier').notNull(),
    token: text('token').notNull(),
    expires: timestamp('expires', { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })],
)

export const services = pgTable(
  'services',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: maxServiceNameLength }).notNull(),
    category: text('category').$type<ServiceCategory>().notNull(),
    priceInGrosze: integer('price_in_grosze').notNull(),
    // Услуга, убранная из каталога. Строки посещений хранят снимок названия и цены.
    archivedAt: timestamp('archived_at', { withTimezone: true }),
  },
  (table) => [
    check('services_name_not_blank', sql`length(btrim(${table.name})) > 0`),
    check(
      'services_category_valid',
      sql`${table.category} in ('manicure', 'pedicure', 'extras')`,
    ),
    check('services_price_nonnegative', sql`${table.priceInGrosze} >= 0`),
  ],
)

export const clients = pgTable(
  'clients',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: maxClientNameLength }).notNull(),
    note: varchar('note', { length: maxClientNoteLength }),
    // «Мой клиент» (true) или «Клиент салона» (false). Только пометка для мастера.
    isOwn: boolean('is_own').notNull().default(false),
  },
  (table) => [check('clients_name_not_blank', sql`length(btrim(${table.name})) > 0`)],
)

export const visits = pgTable(
  'visits',
  {
    id: uuid('id').primaryKey(),
    clientId: uuid('client_id').references(() => clients.id),
    date: date('date', { mode: 'string' }).notNull(),
    // Время начала посещения по Варшаве, ЧЧ:ММ:СС с шагом 20 минут. Порядок посещений одного дня.
    time: time('visit_time').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    totalInGrosze: integer('total_in_grosze').notNull(),
    tipsInGrosze: integer('tips_in_grosze').notNull().default(0),
    revision: integer('revision').notNull().default(0),
    // Процент мастера на момент записи. Начисление = стоимость услуг × процент.
    payoutPercent: integer('payout_percent').notNull().default(defaultPayoutPercent),
    coatingDefects: text('coating_defects')
      .array()
      .$type<CoatingDefect[]>()
      .notNull()
      .default(sql`'{}'::text[]`),
    coatingNote: text('coating_note'),
  },
  (table) => [
    index('visits_recent_idx').on(table.date, table.time, table.createdAt, table.id),
    index('visits_client_recent_idx').on(
      table.clientId,
      table.date,
      table.time,
      table.createdAt,
      table.id,
    ),
    check('visits_total_nonnegative', sql`${table.totalInGrosze} >= 0`),
    check('visits_tips_nonnegative', sql`${table.tipsInGrosze} >= 0`),
    check('visits_payout_percent_valid', sql`${table.payoutPercent} between 0 and 100`),
  ],
)

export const materials = pgTable(
  'materials',
  {
    key: text('key').primaryKey(),
    name: varchar('name', { length: maxMaterialNameLength }).notNull(),
    normalizedName: text('normalized_name').notNull(),
    note: text('note'),
    categories: text('categories').array().$type<MaterialCategory[]>().notNull(),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
  },
  (table) => [
    uniqueIndex('materials_active_name_idx')
      .on(table.normalizedName)
      .where(sql`${table.archivedAt} is null`),
  ],
)

export const visitMaterials = pgTable(
  'visit_materials',
  {
    visitId: uuid('visit_id')
      .notNull()
      .references(() => visits.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    category: text('category').$type<MaterialCategory>().notNull(),
    materialKey: text('material_key').references(() => materials.key),
    name: varchar('name', { length: maxMaterialNameLength }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.visitId, table.position] }),
    index('visit_materials_catalog_idx').on(table.materialKey),
  ],
)

export const visitServices = pgTable(
  'visit_services',
  {
    visitId: uuid('visit_id')
      .notNull()
      .references(() => visits.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    serviceId: uuid('service_id')
      .notNull()
      .references(() => services.id),
    name: varchar('name', { length: maxServiceNameLength }).notNull(),
    unitPriceInGrosze: integer('unit_price_in_grosze').notNull(),
    quantity: integer('quantity').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.visitId, table.position] }),
    check('visit_services_price_nonnegative', sql`${table.unitPriceInGrosze} >= 0`),
    check('visit_services_quantity_valid', sql`${table.quantity} between 1 and 999`),
  ],
)

/** Список технологий мастера по типу услуги. Название — просто текст. */
export const techniques = pgTable(
  'techniques',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    category: text('category').$type<TechniqueCategory>().notNull(),
    name: varchar('name', { length: maxTechniqueNameLength }).notNull(),
    // Технология, убранная из списка. Посещения хранят снимок названия.
    archivedAt: timestamp('archived_at', { withTimezone: true }),
  },
  (table) => [
    check('techniques_category_valid', sql`${table.category} in ('manicure', 'pedicure')`),
    check('techniques_name_not_blank', sql`length(btrim(${table.name})) > 0`),
  ],
)

/** Технология посещения по типу услуги: снимок названия из списка и заметка. */
export const visitTechniques = pgTable(
  'visit_techniques',
  {
    visitId: uuid('visit_id')
      .notNull()
      .references(() => visits.id, { onDelete: 'cascade' }),
    category: text('category').$type<TechniqueCategory>().notNull(),
    name: varchar('name', { length: maxTechniqueNameLength }),
    note: varchar('note', { length: maxWorkNoteLength }),
  },
  (table) => [
    primaryKey({ columns: [table.visitId, table.category] }),
    check(
      'visit_techniques_category_valid',
      sql`${table.category} in ('manicure', 'pedicure')`,
    ),
  ],
)

export const employerPayouts = pgTable(
  'employer_payouts',
  {
    id: uuid('id').primaryKey(),
    amountInGrosze: integer('amount_in_grosze').notNull(),
    receivedDate: date('received_date', { mode: 'string' }).notNull(),
    note: varchar('note', { length: 2000 }),
  },
  (table) => [
    index('employer_payouts_received_idx').on(table.receivedDate, table.id),
    check('employer_payouts_amount_positive', sql`${table.amountInGrosze} > 0`),
  ],
)

/** Настройки приложения: одна строка с id = 1. */
export const settings = pgTable(
  'settings',
  {
    id: integer('id').primaryKey().default(1),
    payoutPercent: integer('payout_percent').notNull().default(defaultPayoutPercent),
  },
  (table) => [
    check('settings_single_row', sql`${table.id} = 1`),
    check('settings_payout_percent_valid', sql`${table.payoutPercent} between 0 and 100`),
  ],
)
