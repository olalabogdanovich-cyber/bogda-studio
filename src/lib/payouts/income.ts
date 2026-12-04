/** Доход по неделям или месяцам: чистые функции без базы, их проверяют тесты. */

export type IncomeUnit = 'week' | 'month'

export type IncomePeriod = {
  /** Первый день периода: понедельник недели или 1-е число месяца, ГГГГ-ММ-ДД. */
  start: string
  /** Моя часть за услуги в грошах. */
  accrued: number
  tips: number
  visits: number
  services: number
  servicesTotal: number
}

const day = 86_400_000
const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`)
const toIso = (date: Date) => date.toISOString().slice(0, 10)

/** Начало периода, в который попадает дата. Неделя начинается в понедельник. */
export function periodStart(iso: string, unit: IncomeUnit) {
  if (unit === 'month') return `${iso.slice(0, 7)}-01`
  const date = toDate(iso)
  const weekday = (date.getUTCDay() + 6) % 7
  return toIso(new Date(date.getTime() - weekday * day))
}

/** Ключи последних count периодов от старых к новым, последний — текущий. */
export function periodKeys(unit: IncomeUnit, todayIso: string, count: number) {
  const current = toDate(periodStart(todayIso, unit))
  return Array.from({ length: count }, (_, index) => {
    const back = count - 1 - index
    if (unit === 'week') return toIso(new Date(current.getTime() - back * 7 * day))
    const date = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - back, 1))
    return toIso(date)
  })
}

/** Периоды без посещений получают нули, лишние строки отбрасываются. */
export function fillPeriods(rows: IncomePeriod[], keys: string[]): IncomePeriod[] {
  const byStart = new Map(rows.map((row) => [row.start, row]))
  return keys.map(
    (start) =>
      byStart.get(start) ?? {
        start,
        accrued: 0,
        tips: 0,
        visits: 0,
        services: 0,
        servicesTotal: 0,
      },
  )
}

/** Моя часть из суммы «стоимость × процент»: округление до гроша. */
export function accruedFromWeighted(weighted: string | number | bigint | null) {
  return Number((BigInt(weighted ?? 0) + BigInt(50)) / BigInt(100))
}

/** Изменение в процентах к предыдущему периоду; null, если сравнивать не с чем. */
export function trendPercent(current: number, previous: number) {
  if (previous <= 0) return null
  return Math.round(((current - previous) / previous) * 100)
}
