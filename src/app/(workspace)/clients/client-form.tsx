'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { Segmented } from '@/components/ui/controls'
import { FieldError, FormMessage, TextArea, TextField } from '@/components/ui/form'
import { BottomAction, Section } from '@/components/ui/layout'
import { SubmitButton } from '@/components/ui/submit-button'
import { createClient, updateClient, type ClientErrors } from '@/lib/clients/actions'
import {
  clientOwnerOptions,
  maxClientNameLength,
  maxClientNoteLength,
  type ClientOwner,
} from '@/lib/clients/fields'

/** Новая карточка или исправление существующей (edit). */
export function ClientForm({
  edit,
}: {
  edit?: { id: string; name: string; note: string | null; isOwn: boolean }
}) {
  const router = useRouter()
  const [name, setName] = useState(edit?.name ?? '')
  const [note, setNote] = useState(edit?.note ?? '')
  const [owner, setOwner] = useState<ClientOwner>(edit?.isOwn ? 'own' : 'salon')
  const [errors, setErrors] = useState<ClientErrors>({})
  const [saved, setSaved] = useState(false)

  return (
    <ActivityForm
      className="contents"
      noValidate
      action={async (data) => {
        if (saved) return false
        try {
          const result = edit ? await updateClient(edit.id, data) : await createClient(data)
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

      <Section title="Чей клиент">
        <input type="hidden" name="clientOwner" value={owner} />
        <Segmented
          label="Чей клиент"
          value={owner}
          options={clientOwnerOptions}
          onChange={setOwner}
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
        <SubmitButton disabled={saved}>
          {edit ? 'Сохранить изменения' : 'Сохранить карточку'}
        </SubmitButton>
      </BottomAction>
    </ActivityForm>
  )
}
