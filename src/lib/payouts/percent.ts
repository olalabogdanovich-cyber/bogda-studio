/** Процент мастера, пока его не изменили в настройках. */
export const defaultPayoutPercent = 40

/** Целый процент от 0 до 100 из строки формы («40», «100 %») или null. */
export function parsePayoutPercent(value: unknown) {
  if (typeof value !== 'string') return null
  const match = /^\s*(\d{1,3})\s*%?\s*$/.exec(value)
  if (!match) return null
  const percent = Number(match[1])
  return percent <= 100 ? percent : null
}

/** Начисление по одному посещению в грошах, с округлением до гроша. */
export function visitAccrual(totalInGrosze: number, percent: number) {
  return Math.round((totalInGrosze * percent) / 100)
}
