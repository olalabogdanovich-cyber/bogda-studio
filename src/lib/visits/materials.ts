export const materialCategories = {
  substrate: 'Подложка',
  gel: 'Основной гель',
  top: 'Топ',
  extra: 'Дополнительные материалы',
} as const

export type MaterialCategory = keyof typeof materialCategories
export const materialCategoryEntries = Object.entries(materialCategories) as [
  MaterialCategory,
  string,
][]
export const maxMaterialNameLength = 160
export const maxMaterialNoteLength = 2000

export type VisitMaterial = {
  category: MaterialCategory
  name: string
  materialKey: string | null
  originalPosition?: number
}

export type CatalogMaterial = {
  key: string
  name: string
  categories: MaterialCategory[]
  note: string | null
  lastUsed: Partial<Record<MaterialCategory, string>>
}

export function materialHref(key: string, fromVisit?: string) {
  const search = new URLSearchParams({ key })
  if (fromVisit) search.set('fromVisit', fromVisit)
  return `/materials/view?${search}`
}

export function isMaterialCategory(value: unknown): value is MaterialCategory {
  return typeof value === 'string' && Object.hasOwn(materialCategories, value)
}

export function normalizeMaterialName(name: string) {
  return name.trim().toLowerCase()
}

export function isMaterialKey(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxMaterialNameLength * 2 &&
    !value.includes('\0')
  )
}

type MaterialChoice = { category: MaterialCategory } & (
  | { originalPosition: number; materialKey?: never }
  | { materialKey: string; originalPosition?: never }
)

export function readMaterialChoices(input: FormDataEntryValue | null): MaterialChoice[] | null {
  if (input === null) return []
  if (typeof input !== 'string') return null

  try {
    const entries: unknown = JSON.parse(input)
    if (!Array.isArray(entries)) return null
    const choices: MaterialChoice[] = []
    for (const entry of entries as unknown[]) {
      if (typeof entry !== 'object' || entry === null) return null
      const { category, materialKey, originalPosition } = entry as Record<string, unknown>
      if (!isMaterialCategory(category)) return null
      if (
        typeof originalPosition === 'number' &&
        Number.isSafeInteger(originalPosition) &&
        originalPosition >= 0
      ) {
        choices.push({ category, originalPosition })
      } else if (isMaterialKey(materialKey)) {
        choices.push({ category, materialKey })
      } else {
        return null
      }
    }
    return choices
  } catch {
    return null
  }
}
