'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { SubmitButton } from '@/components/submit-button'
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
      className="grid gap-4"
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
          setErrors({ form: 'Не удалось сохранить карточку. Попробуй ещё раз.' })
          return false
        }
      }}
      noValidate
    >
      <div className="grid gap-1.5 text-sm">
        <label htmlFor="client-name">Имя или псевдоним</label>
        <input
          aria-describedby={errors.clientName ? 'client-name-error' : undefined}
          aria-invalid={Boolean(errors.clientName)}
          className="work-input"
          id="client-name"
          maxLength={maxClientNameLength}
          name="clientName"
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
        {errors.clientName && (
          <p id="client-name-error" role="alert">
            {errors.clientName}
          </p>
        )}
      </div>
      <div className="grid gap-1.5 text-sm">
        <label htmlFor="client-note">Заметка</label>
        <textarea
          aria-describedby={errors.clientNote ? 'client-note-error' : undefined}
          aria-invalid={Boolean(errors.clientNote)}
          className="work-input"
          id="client-note"
          maxLength={maxClientNoteLength}
          name="clientNote"
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          value={note}
        />
        {errors.clientNote && (
          <p id="client-note-error" role="alert">
            {errors.clientNote}
          </p>
        )}
      </div>
      {errors.form && (
        <p className="text-sm" role="alert">
          {errors.form}
        </p>
      )}
      <SubmitButton className="work-button work-button-primary w-full" disabled={saved}>
        Сохранить карточку
      </SubmitButton>
    </ActivityForm>
  )
}
