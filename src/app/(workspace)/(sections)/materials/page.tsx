import { IconButton } from '@/components/ui/button'
import { PlusIcon } from '@/components/ui/icons'
import { LargeTitle, Screen, Section } from '@/components/ui/layout'
import { Row } from '@/components/ui/row'
import { SectionLink } from '@/components/ui/stat'
import { listMaterialCatalog } from '@/lib/materials/queries'
import { materialCategoryEntries, materialHref } from '@/lib/visits/materials'

export default async function MaterialsPage() {
  const materials = await listMaterialCatalog()

  return (
    <Screen>
      <LargeTitle
        title="Материалы"
        action={
          <IconButton variant="glass" label="Добавить материал" href="/materials/new">
            <PlusIcon />
          </IconButton>
        }
      />
      {materialCategoryEntries.map(([category, label]) => {
        const entries = materials.filter((material) => material.categories.includes(category))
        return (
          <Section
            key={category}
            title={label}
            aside={
              <SectionLink href={`/materials/new?category=${category}`}>Добавить</SectionLink>
            }
          >
            {entries.length ? (
              entries.map(({ key, name }) => (
                <Row key={key} href={materialHref(key)} title={name} />
              ))
            ) : (
              <Row title={<span className="text-muted">Пока нет материалов</span>} compact />
            )}
          </Section>
        )
      })}
    </Screen>
  )
}
