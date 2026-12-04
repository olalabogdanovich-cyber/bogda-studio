type Forms = readonly [one: string, few: string, many: string]

/** plural(2, visitWords) === '2 посещения'. */
export function plural(count: number, [one, few, many]: Forms) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} ${one}`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} ${few}`
  return `${count} ${many}`
}

export const visitWords: Forms = ['посещение', 'посещения', 'посещений']
export const payoutWords: Forms = ['выплата', 'выплаты', 'выплат']
export const serviceWords: Forms = ['услуга', 'услуги', 'услуг']
