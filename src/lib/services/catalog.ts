export const serviceCategories = {
  manicure: 'Маникюр',
  pedicure: 'Педикюр',
  extras: 'Дополнительные услуги',
} as const

export type ServiceCategory = keyof typeof serviceCategories

export function isServiceCategory(value: unknown): value is ServiceCategory {
  return typeof value === 'string' && Object.hasOwn(serviceCategories, value)
}

export const maxPriceInGrosze = 2_147_483_647
export const maxServiceNameLength = 120

export function parseServicePrice(input: string): number | null {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(input.trim())
  if (!match) return null

  const [, whole, fraction = ''] = match
  const price = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  return price <= maxPriceInGrosze ? price : null
}

const plnFormat = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })

export function formatServicePrice(priceInGrosze: number | bigint) {
  if (typeof priceInGrosze === 'number') return plnFormat.format(priceInGrosze / 100)

  const whole = priceInGrosze / BigInt(100)
  const remainder = priceInGrosze % BigInt(100)
  const fraction = String(remainder < BigInt(0) ? -remainder : remainder).padStart(2, '0')
  const signedWhole = whole === BigInt(0) && priceInGrosze < BigInt(0) ? -0 : whole
  return plnFormat
    .formatToParts(signedWhole)
    .map((part) => (part.type === 'fraction' ? fraction : part.value))
    .join('')
}
