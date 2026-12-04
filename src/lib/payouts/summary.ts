export function payoutSummary(serviceTotal: bigint, tips: bigint, paid: bigint) {
  const zero = BigInt(0)
  const accrued = (serviceTotal * BigInt(40) + BigInt(50)) / BigInt(100)
  const difference = accrued - paid

  return {
    accrued,
    tips,
    paid,
    outstanding: difference > zero ? difference : zero,
    overpaid: difference < zero ? -difference : zero,
  }
}
