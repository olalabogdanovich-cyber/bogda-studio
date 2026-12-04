/** Шаг округления времени, которое подставляется в новое посещение, в минутах. */
export const timeStep = 20

const pad = (value: number) => String(value).padStart(2, '0')
const hhmm = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`

const warsawClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Warsaw',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Текущее время по Варшаве, округлённое до ближайшего шага и не позже 23:40: «14:20». */
export function workspaceTime(date: Date = new Date(), step = timeStep) {
  const [hours, minutes] = warsawClock.format(date).split(':').map(Number)
  const rounded = Math.round((hours * 60 + minutes) / step) * step
  return hhmm(Math.min(rounded, 24 * 60 - step))
}

/** «14:20» из поля формы или null, если такого времени нет. Минуты — любые. */
export function parseVisitTime(value: unknown) {
  if (typeof value !== 'string') return null
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim())
  return match ? `${match[1]}:${match[2]}` : null
}

/** «14:20» из значения столбца time «14:20:00». */
export function shortTime(value: string) {
  return value.slice(0, 5)
}
