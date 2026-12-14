'use client'

import { useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { FieldError, TextField } from '@/components/ui/form'
import { AlertIcon, SearchIcon, TagIcon, TrashIcon } from '@/components/ui/icons'
import { EmptyState, Section } from '@/components/ui/layout'
import { Row, RowIcon } from '@/components/ui/row'
import { Sheet } from '@/components/ui/sheet'
import {
  materialCategories,
  materialCategoryEntries,
  maxMaterialNameLength,
  normalizeMaterialName,
  type CatalogMaterial,
  type MaterialCategory,
  type VisitMaterial,
} from '@/lib/visits/materials'

export function VisitMaterialFields({
  initialMaterials,
  catalog,
  error,
  onChange,
}: {
  initialMaterials?: VisitMaterial[]
  catalog: CatalogMaterial[]
  error?: string
  onChange: () => void
}) {
  const searchId = useId()
  const errorId = useId()
  const picker = useRef<HTMLDialogElement>(null)
  const [materials, setMaterials] = useState(initialMaterials ?? [])
  const [category, setCategory] = useState<MaterialCategory>('substrate')
  const [query, setQuery] = useState('')

  const selected = materials.filter((material) => material.category === category)
  const selectedKeys = new Set(selected.map(({ materialKey }) => materialKey))
  const search = normalizeMaterialName(query)
  const categoryCatalog = catalog.filter((material) => material.categories.includes(category))
  const matching = categoryCatalog.filter(({ name }) =>
    normalizeMaterialName(name).includes(search),
  )
  const options = matching
    .filter(({ key }) => !selectedKeys.has(key))
    .sort((a, b) => {
      const byUse = (b.lastUsed[category] ?? '').localeCompare(a.lastUsed[category] ?? '')
      return byUse || a.name.localeCompare(b.name, 'ru')
    })

  return (
    <>
      <Section
        title="Материалы"

        describedBy={error ? errorId : undefined}
        invalid={Boolean(error)}
        footer={<FieldError id={errorId}>{error}</FieldError>}
      >
        <input
          type="hidden"
          name="materials"
          value={JSON.stringify(
            materials.map(({ category, materialKey, originalPosition }) =>
              originalPosition === undefined
                ? { category, materialKey }
                : { category, originalPosition },
            ),
          )}
        />
        {materialCategoryEntries.map(([entry, label]) => {
          const names = materials
            .filter((material) => material.category === entry)
            .map(({ name }) => name)
          return (
            <Row
              key={entry}
              title={label}
              subtitle={names.join(' · ') || 'Выбрать'}
              chevron
              onClick={() => {
                setCategory(entry)
                setQuery('')
                picker.current?.showModal()
              }}
            />
          )
        })}
      </Section>

      <Sheet ref={picker} title={materialCategories[category]}>
        <Section>
          <TextField
            id={searchId}
            label="Поиск по названию"
            icon={<SearchIcon size={18} />}
            placeholder="Например, KODI"
            value={query}
            maxLength={maxMaterialNameLength}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing)
                event.preventDefault()
            }}
          />
        </Section>
        {selected.length > 0 && (
          <Section title="В посещении">
            {selected.map((material) => (
              <Row
                key={
                  material.originalPosition === undefined
                    ? `catalog:${material.materialKey}`
                    : `saved:${material.originalPosition}`
                }
                title={material.name}
                value={<TrashIcon size={18} />}
                label={`Убрать ${material.name}`}
                onClick={() => {
                  setMaterials((current) => current.filter((entry) => entry !== material))
                  onChange()
                }}
              />
            ))}
          </Section>
        )}
        {options.length > 0 && (
          <Section title="Из списка">
            {options.map(({ key, name, note }) => (
              <Row
                key={key}
                title={name}
                leading={
                  note ? (
                    <RowIcon>
                      <AlertIcon />
                    </RowIcon>
                  ) : undefined
                }
                subtitle={note ? <span className="block ds-prose">{note}</span> : undefined}
                onClick={() => {
                  setMaterials((current) => [...current, { category, name, materialKey: key }])
                  setQuery('')
                  onChange()
                }}
              />
            ))}
          </Section>
        )}
        {categoryCatalog.length === 0 ? (
          <EmptyState
            icon={<TagIcon />}
            title="В категории пока нет материалов"
            text="Добавьте материал в разделе «Ещё» → «Материалы»."
          />
        ) : matching.length === 0 ? (
          <EmptyState
            icon={<SearchIcon />}
            title="Материалы не найдены"
            text="Попробуйте другое название."
          />
        ) : null}
        <Button variant="secondary" onClick={() => picker.current?.close()}>
          Готово
        </Button>
      </Sheet>
    </>
  )
}
