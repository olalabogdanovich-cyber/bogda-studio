const timeZone = 'Europe/Warsaw'

const numericFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const headingFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

export function workspaceDate(date: Date = new Date()) {
  const numeric = numericFormat.format(date)
  const [day, month, year] = numeric.split('.')
  return {
    numeric,
    iso: `${year}-${month}-${day}`,
    heading: headingFormat.format(date),
  }
}

export function parseVisitDate(value: string) {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value.trim())
  if (!match) return null

  const [, dayText, monthText, yearText] = match
  const day = Number(dayText)
  const month = Number(monthText) - 1
  const year = Number(yearText)
  const date = new Date(Date.UTC(year, month, day))

  return year >= 1000 && date.getUTCMonth() === month && date.getUTCDate() === day ? date : null
}

export function displayVisitDate(iso: string) {
  return iso.split('-').reverse().join('.')
}

const dayMonthFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
})
const dayMonthYearFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const shortDayFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
})
const weekdayFormat = new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC', weekday: 'long' })

const isoDate = (iso: string) => new Date(`${iso}T00:00:00Z`)
const daysBetween = (from: string, to: string) =>
  Math.round((isoDate(to).getTime() - isoDate(from).getTime()) / 86_400_000)
const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase('ru') + text.slice(1)

/** «4 декабря» в текущем году, иначе «4 декабря 2025 г.». */
export function dayMonthLabel(iso: string, todayIso = workspaceDate().iso) {
  return iso.slice(0, 4) === todayIso.slice(0, 4)
    ? dayMonthFormat.format(isoDate(iso))
    : dayMonthYearFormat.format(isoDate(iso))
}

/** «Пятница». */
export function weekdayLabel(iso: string) {
  return capitalize(weekdayFormat.format(isoDate(iso)))
}

/** «Сегодня, 4 декабря», «Вчера, 3 декабря» или «Вторник, 1 декабря». */
export function dayLabel(iso: string, todayIso = workspaceDate().iso) {
  const days = daysBetween(iso, todayIso)
  const date = dayMonthLabel(iso, todayIso)
  if (days === 0) return `Сегодня, ${date}`
  if (days === 1) return `Вчера, ${date}`
  return `${weekdayLabel(iso)}, ${date}`
}

/** Дата в заголовке строки списка: «Сегодня», «Вчера» или «1 декабря». */
export function rowDayLabel(iso: string, todayIso = workspaceDate().iso) {
  const days = daysBetween(iso, todayIso)
  if (days === 0) return 'Сегодня'
  if (days === 1) return 'Вчера'
  return dayMonthLabel(iso, todayIso)
}

/** Короткая дата под суммой в строке: «Сегодня», «Вчера» или «1 дек.». */
export function shortDayLabel(iso: string, todayIso = workspaceDate().iso) {
  const days = daysBetween(iso, todayIso)
  if (days === 0) return 'Сегодня'
  if (days === 1) return 'Вчера'
  return iso.slice(0, 4) === todayIso.slice(0, 4)
    ? shortDayFormat.format(isoDate(iso))
    : displayVisitDate(iso)
}

const monthNameFormat = new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC', month: 'long' })

/** Строка месяца ГГГГ-ММ, например из адреса «/visits?month=2026-12». */
export function isMonthKey(value: unknown): value is string {
  return typeof value === 'string' && /^[1-9]\d{3}-(?:0[1-9]|1[0-2])$/.test(value)
}

/** «Декабрь 2026» из «2026-12». */
export function monthTitle(month: string) {
  return `${capitalize(monthNameFormat.format(isoDate(`${month}-01`)))} ${month.slice(0, 4)}`
}

/** Соседний месяц: shiftMonth('2026-12', 1) === '2027-01'. */
export function shiftMonth(month: string, delta: number) {
  const [year, monthNumber] = month.split('-').map(Number)
  const date = new Date(Date.UTC(year, monthNumber - 1 + delta, 1))
  return date.toISOString().slice(0, 7)
}

/** «2026-12-04» из «04.12.2026» или null. */
export function visitDateToIso(value: string) {
  const date = parseVisitDate(value)
  return date ? date.toISOString().slice(0, 10) : null
}
