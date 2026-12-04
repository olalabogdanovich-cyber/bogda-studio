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
