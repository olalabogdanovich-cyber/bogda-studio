/**
 * Долг работодателя. weightedServices — сумма «стоимость услуг × процент мастера» по всем
 * посещениям в грошах-процентах; моя часть округляется до гроша один раз.
 */
export function payoutSummary(weightedServices: bigint, paid: bigint) {
  const zero = BigInt(0)
  const accrued = (weightedServices + BigInt(50)) / BigInt(100)
  const difference = accrued - paid

  return {
    accrued,
    paid,
    outstanding: difference > zero ? difference : zero,
    overpaid: difference < zero ? -difference : zero,
  }
}
