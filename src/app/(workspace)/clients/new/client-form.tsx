'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { FieldError, FormMessage, TextArea, TextField } from '@/components/ui/form'
import { BottomAction, Section } from '@/components/ui/layout'
import { SubmitButton } from '@/components/ui/submit-button'
import { createClient, type ClientErrors } from '@/lib/clients/actions'
import { maxClientNameLength, maxClientNoteLength } from '@/lib/clients/fields'

export function ClientForm() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<ClientErrors>({})
  const [saved, setSaved] = useState(false)

  return (
    <ActivityForm
      className="contents"
      noValidate
      action={async (data) => {
        if (saved) return false
        try {
          const result = await createClient(data)
          if (result.errors) {
            setErrors(result.errors)
            return false
          }
          setSaved(true)
          router.replace(`/clients/${result.id}`)
        } catch {
          setErrors({ form: 'Не удалось сохранить карточку. Попробуйте ещё раз.' })
          return false
        }
      }}
    >
      <Section
        title="Имя"
        invalid={Boolean(errors.clientName)}
        footer={<FieldError id="client-name-error">{errors.clientName}</FieldError>}
      >
        <TextField
          id="client-name"
          name="clientName"
          placeholder="Имя или псевдоним"
          maxLength={maxClientNameLength}
          autoComplete="off"
          value={name}
          aria-invalid={Boolean(errors.clientName)}
          aria-describedby={errors.clientName ? 'client-name-error' : undefined}
          onChange={(event) => setName(event.target.value)}
        />
      </Section>

      <Section
        title="Заметка"
        invalid={Boolean(errors.clientNote)}
        footer={<FieldError id="client-note-error">{errors.clientNote}</FieldError>}
      >
        <TextArea
          id="client-note"
          name="clientNote"
          placeholder="Предпочтения, аллергии, любимые оттенки"
          maxLength={maxClientNoteLength}
          rows={4}
          value={note}
          aria-invalid={Boolean(errors.clientNote)}
          aria-describedby={errors.clientNote ? 'client-note-error' : undefined}
          onChange={(event) => setNote(event.target.value)}
        />
      </Section>

      <FormMessage>{errors.form}</FormMessage>

      <BottomAction standalone>
        <SubmitButton disabled={saved}>Сохранить карточку</SubmitButton>
      </BottomAction>
    </ActivityForm>
  )
}
