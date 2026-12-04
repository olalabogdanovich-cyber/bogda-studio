'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { ChoiceList } from '@/components/ui/controls'
import { FieldError, FormMessage, Hint, TextField } from '@/components/ui/form'
import { BottomAction, Section } from '@/components/ui/layout'
import { SubmitButton } from '@/components/ui/submit-button'
import {
  createTechnique,
  updateTechnique,
  type TechniqueErrors,
} from '@/lib/techniques/actions'
import {
  maxTechniqueNameLength,
  techniqueCategories,
  type TechniqueCategory,
} from '@/lib/visits/technique'

/** Новая технология или исправление существующей (edit). */
export function TechniqueForm({
  initialCategory,
  edit,
}: {
  initialCategory?: TechniqueCategory
  edit?: { id: string; name: string; category: TechniqueCategory }
}) {
  const router = useRouter()
  const [name, setName] = useState(edit?.name ?? '')
  const [category, setCategory] = useState<TechniqueCategory | ''>(
    edit?.category ?? initialCategory ?? '',
  )
  const [errors, setErrors] = useState<TechniqueErrors>({})

  return (
    <ActivityForm
      className="contents"
      noValidate
      action={async (data) => {
        const result = edit ? await updateTechnique(edit.id, data) : await createTechnique(data)
        if (result.errors) {
          setErrors(result.errors)
          return false
        }
        router.replace(`/techniques#${result.category}`)
      }}
    >
      <Section
        title="Технология"
        invalid={Boolean(errors.name)}
        footer={
          <>
            {edit && (
              <Hint>Новое название появится в новых посещениях. Прошлые сохранят прежнее.</Hint>
            )}
            <FieldError id="technique-name-error">{errors.name}</FieldError>
          </>
        }
      >
        <TextField
          id="technique-name"
          name="name"
          placeholder="Например, «База + топ»"
          maxLength={maxTechniqueNameLength}
          autoComplete="off"
          value={name}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'technique-name-error' : undefined}
          onChange={(event) => setName(event.target.value)}
        />
      </Section>

      <Section
        title="Для чего"
        invalid={Boolean(errors.category)}
        footer={<FieldError>{errors.category}</FieldError>}
      >
        <ChoiceList
          name="category"
          label="Тип услуги"
          value={category}
          options={techniqueCategories}
          onChange={setCategory}
        />
      </Section>

      <FormMessage>{errors.form}</FormMessage>

      <BottomAction standalone>
        <SubmitButton>{edit ? 'Сохранить изменения' : 'Сохранить технологию'}</SubmitButton>
      </BottomAction>
    </ActivityForm>
  )
}
