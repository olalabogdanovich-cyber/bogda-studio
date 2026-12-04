import { displayVisitDate, isMonthKey, monthTitle, visitDateToIso } from '../workspace/date'

export type FinancePeriodKind = 'current' | 'month' | 'all' | 'range'
export type FinanceDates = { start?: string; end: string }
export type FinancePeriod =
  | { kind: 'all'; end: string }
  | { kind: 'current' | 'month' | 'range'; start: string; end: string }

type PeriodParams = { period?: unknown; month?: unknown; from?: unknown; to?: unknown }

function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && visitDateToIso(displayVisitDate(value)) === value
}

export function financePeriod(params: PeriodParams, today: string): FinancePeriod {
  const currentMonth = today.slice(0, 7)
  const { period, month, from, to } = params
  if (period === 'all') return { kind: 'all', end: today }
  if (period === 'range' && isIsoDate(from) && isIsoDate(to) && from <= to)
    return { kind: 'range', start: from, end: to }
  if (period === 'month' && isMonthKey(month) && month !== currentMonth) {
    const [year, monthNumber] = month.split('-').map(Number)
    const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
    return { kind: 'month', start: `${month}-01`, end: `${month}-${lastDay}` }
  }
  return { kind: 'current', start: `${currentMonth}-01`, end: today }
}

export function financeHref(period: FinancePeriod, pathname = '/payouts') {
  if (period.kind === 'current') return pathname
  const params = new URLSearchParams({ period: period.kind })
  if (period.kind === 'month') params.set('month', period.start.slice(0, 7))
  if (period.kind === 'range') {
    params.set('from', period.start)
    params.set('to', period.end)
  }
  return `${pathname}?${params}`
}

export function financePeriodTitle(period: FinancePeriod) {
  if (period.kind === 'all') return 'Всё время'
  if (period.kind === 'range')
    return `${displayVisitDate(period.start)} — ${displayVisitDate(period.end)}`
  return monthTitle(period.start.slice(0, 7))
}
