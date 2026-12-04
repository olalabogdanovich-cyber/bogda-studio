'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { CheckList } from '@/components/ui/controls'
import { FieldError, FormMessage, TextArea, TextField } from '@/components/ui/form'
import { BottomAction, Section } from '@/components/ui/layout'
import { SubmitButton } from '@/components/ui/submit-button'
import { saveMaterial, type MaterialErrors } from '@/lib/materials/actions'
import {
  materialCategoryEntries,
  maxMaterialNameLength,
  maxMaterialNoteLength,
  type MaterialCategory,
} from '@/lib/visits/materials'

export function MaterialForm({
  initialCategory,
  edit,
  back = '/materials',
}: {
  initialCategory?: MaterialCategory
  edit?: { key: string; name: string; categories: MaterialCategory[]; note: string | null }
  back?: string
}) {
  const router = useRouter()
  const [name, setName] = useState(edit?.name ?? '')
  const [note, setNote] = useState(edit?.note ?? '')
  const [categories, setCategories] = useState(
    edit?.categories ?? (initialCategory ? [initialCategory] : []),
  )
  const [errors, setErrors] = useState<MaterialErrors>({})

  useEffect(() => {
    const target = errors.name
      ? 'material-name'
      : errors.categories
        ? 'material-categories'
        : errors.note
          ? 'material-note'
          : null
    if (target) document.getElementById(target)?.scrollIntoView({ block: 'center' })
  }, [errors])

  return (
    <ActivityForm
      className="contents"
      noValidate
      action={async (data) => {
        const result = await saveMaterial(edit?.key ?? null, data)
        if (result.errors) {
          setErrors(result.errors)
          return false
        }
        router.replace(back)
      }}
    >
      <Section
        title="Материал"
        invalid={Boolean(errors.name)}
        footer={<FieldError id="material-name-error">{errors.name}</FieldError>}
      >
        <TextField
          id="material-name"
          name="name"
          label="Название"
          placeholder="Например, KODI каучуковая база"
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={maxMaterialNameLength}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'material-name-error' : undefined}
        />
      </Section>
      <Section
        id="material-categories"
        title="Категории"
        invalid={Boolean(errors.categories)}
        footer={<FieldError>{errors.categories}</FieldError>}
      >
        <CheckList
          name="category"
          label="Категории"
          options={materialCategoryEntries}
          values={categories}
          onChange={setCategories}
        />
      </Section>
      <Section
        title="Комментарий"
        invalid={Boolean(errors.note)}
        footer={<FieldError id="material-note-error">{errors.note}</FieldError>}
      >
        <TextArea
          id="material-note"
          name="note"
          placeholder="Например, с базой KODI даёт отслойки"
          aria-label="Комментарий"
          rows={3}
          maxLength={maxMaterialNoteLength}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          aria-invalid={Boolean(errors.note)}
          aria-describedby={errors.note ? 'material-note-error' : undefined}
        />
      </Section>
      <FormMessage>{errors.form}</FormMessage>
      <BottomAction standalone>
        <SubmitButton>{edit ? 'Сохранить изменения' : 'Сохранить материал'}</SubmitButton>
      </BottomAction>
    </ActivityForm>
  )
}
