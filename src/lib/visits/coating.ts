export const coatingTitle = 'Состояние предыдущего покрытия'

export const coatingDefectOptions = [
  ['lifting', 'Отслойки'],
  ['chips', 'Сколы'],
  ['cracks', 'Трещины'],
  ['breakage', 'Поломки'],
] as const

export type CoatingDefect = (typeof coatingDefectOptions)[number][0]
export const maxCoatingNoteLength = 2000

export function coatingDefectSummary(defects: readonly CoatingDefect[]) {
  const labels = coatingDefectOptions
    .filter(([defect]) => defects.includes(defect))
    .map(([, label]) => label)
  return labels.map((label, index) => (index === 0 ? label : label.toLowerCase())).join(', ')
}
