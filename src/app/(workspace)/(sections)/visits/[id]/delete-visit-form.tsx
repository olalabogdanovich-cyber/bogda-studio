'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { Button } from '@/components/ui/button'
import { FormMessage } from '@/components/ui/form'
import { Group } from '@/components/ui/layout'
import { Row } from '@/components/ui/row'
import { Sheet } from '@/components/ui/sheet'
import { SubmitButton } from '@/components/ui/submit-button'
import { deleteVisit, type VisitErrors } from '@/lib/visits/actions'

/** Удаление: красная строка последним блоком экрана и подтверждение в выдвижной панели. */
export function DeleteVisitForm({
  id,
  revision,
  month,
  description,
}: {
  id: string
  revision: number
  month: string
  description: string
}) {
  const router = useRouter()
  const sheet = useRef<HTMLDialogElement>(null)
  const [errors, setErrors] = useState<VisitErrors>({})
  const [deleted, setDeleted] = useState(false)

  return (
    <>
      <Group>
        <Row
          tone="danger"
          title="Удалить посещение"
          disabled={deleted}
          onClick={() => {
            setErrors({})
            sheet.current?.showModal()
          }}
        />
      </Group>

      <Sheet ref={sheet} title="Удалить посещение?">
        <p className="ds-subhead">
          {description} исчезнет из истории, долг работодателя пересчитается. Отменить удаление
          нельзя.
        </p>
        <FormMessage>{errors.conflict ?? errors.form}</FormMessage>
        <ActivityForm
          className="ds-stack"
          action={async () => {
            setErrors({})
            try {
              const result = await deleteVisit(id, revision)
              if (result.errors) {
                setErrors(result.errors)
                return false
              }
              setDeleted(true)
              sheet.current?.close()
              router.replace(`/visits?month=${month}`)
            } catch {
              setErrors({ form: 'Не удалось подтвердить удаление визита. Попробуйте ещё раз.' })
              return false
            }
          }}
        >
          {errors.conflict ? (
            <Button
              variant="secondary"
              block
              onClick={() => {
                sheet.current?.close()
                router.refresh()
              }}
            >
              Открыть актуальные подробности
            </Button>
          ) : (
            <SubmitButton variant="danger" disabled={deleted}>
              Удалить
            </SubmitButton>
          )}
          <Button variant="secondary" block onClick={() => sheet.current?.close()}>
            Отмена
          </Button>
        </ActivityForm>
      </Sheet>
    </>
  )
}
