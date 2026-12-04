import { workspaceDate } from '../workspace/date'

const monthLabel = new Intl.DateTimeFormat('ru-RU', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export function isPayoutMonth(value: unknown): value is string {
  return typeof value === 'string' && /^[1-9]\d{3}-(?:0[1-9]|1[0-2])$/.test(value)
}

export function payoutMonth(value: unknown) {
  return isPayoutMonth(value) ? value : workspaceDate().iso.slice(0, 7)
}

export function payoutMonthRange(month: string) {
  const [year, monthNumber] = month.split('-').map(Number)
  const nextYear = monthNumber === 12 ? year + 1 : year
  const nextMonth = monthNumber === 12 ? '01' : String(monthNumber + 1).padStart(2, '0')
  const next = `${nextYear}-${nextMonth}-01`
  return { start: `${month}-01`, end: next }
}

export function displayPayoutMonth(month: string) {
  return monthLabel.format(new Date(`${month}-01T00:00:00Z`))
}
