'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { SubmitButton } from '@/components/submit-button'
import { deleteVisit, type VisitErrors } from '@/lib/visits/actions'

export function DeleteVisitForm({
  id,
  revision,
  date,
  clientName,
}: {
  id: string
  revision: number
  date: string
  clientName: string | null
}) {
  const router = useRouter()
  const [errors, setErrors] = useState<VisitErrors>({})
  const [deleted, setDeleted] = useState(false)

  return (
    <ActivityForm
      className="grid justify-items-start gap-2"
      onSubmit={(event) => {
        if (
          !window.confirm(
            `Удалить визит ${date} — ${clientName ?? 'Разовый визит'}? Восстановить его нельзя.`,
          )
        ) {
          event.preventDefault()
        }
      }}
      action={async () => {
        setErrors({})
        try {
          const result = await deleteVisit(id, revision)
          if (result.errors) {
            setErrors(result.errors)
            return false
          }
          setDeleted(true)
          router.replace('/visits')
        } catch {
          setErrors({ form: 'Не удалось подтвердить удаление визита. Попробуй ещё раз.' })
          return false
        }
      }}
    >
      <SubmitButton className="work-button text-muted" disabled={deleted || !!errors.conflict}>
        Удалить визит
      </SubmitButton>
      {(errors.conflict || errors.form) && (
        <p className="text-sm" role="alert">
          {errors.conflict ?? errors.form}
        </p>
      )}
      {errors.conflict && (
        <button className="work-button" type="button" onClick={() => router.refresh()}>
          Открыть актуальные подробности
        </button>
      )}
    </ActivityForm>
  )
}
