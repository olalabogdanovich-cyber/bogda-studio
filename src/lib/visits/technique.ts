/** Типы услуг, для которых ведётся технология. */
export const techniqueCategories = [
  ['manicure', 'Маникюр'],
  ['pedicure', 'Педикюр'],
] as const

export type TechniqueCategory = (typeof techniqueCategories)[number][0]

export const maxTechniqueNameLength = 120
export const maxWorkNoteLength = 2000

export function isTechniqueCategory(value: unknown): value is TechniqueCategory {
  return value === 'manicure' || value === 'pedicure'
}

export function techniqueCategoryLabel(category: TechniqueCategory) {
  return techniqueCategories.find(([value]) => value === category)![1]
}

/** Технология одного типа услуги в посещении: название из списка (снимок) и заметка. */
export type Technique = {
  category: TechniqueCategory
  name: string | null
  note: string | null
}
