/**
 * Сводка месяца. weightedServices — сумма «стоимость услуг × процент мастера» по всем
 * посещениям месяца в грошах-процентах. Начисление округляется до гроша один раз за месяц.
 */
export function payoutSummary(weightedServices: bigint, tips: bigint, paid: bigint) {
  const zero = BigInt(0)
  const accrued = (weightedServices + BigInt(50)) / BigInt(100)
  const difference = accrued - paid

  return {
    accrued,
    tips,
    paid,
    outstanding: difference > zero ? difference : zero,
    overpaid: difference < zero ? -difference : zero,
  }
}
