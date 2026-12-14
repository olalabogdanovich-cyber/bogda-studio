'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState, type ReactNode } from 'react'
import { ActivityForm } from '@/components/activity'
import { Button } from './button'
import { FormMessage } from './form'
import { Group } from './layout'
import { Row } from './row'
import { Sheet } from './sheet'
import { SubmitButton } from './submit-button'

/**
 * Необратимое действие: красная строка последним блоком экрана и подтверждение
 * в выдвижной панели. action — серверное действие, которое вернёт { error } при неудаче.
 * После успеха открывается redirectTo.
 */
export function ConfirmAction({
  label,
  title,
  message,
  confirmLabel,
  action,
  redirectTo,
}: {
  label: string
  title: string
  message: ReactNode
  confirmLabel: string
  action: () => Promise<{ error?: string } | void>
  redirectTo: string
}) {
  const router = useRouter()
  const sheet = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState<string>()
  const [done, setDone] = useState(false)

  return (
    <>
      <Group>
        <Row
          tone="danger"
          title={label}
          disabled={done}
          onClick={() => {
            setError(undefined)
            sheet.current?.showModal()
          }}
        />
      </Group>

      <Sheet ref={sheet} title={title}>
        <p className="ds-subhead">{message}</p>
        <FormMessage>{error}</FormMessage>
        <ActivityForm
          className="ds-stack"
          action={async () => {
            setError(undefined)
            try {
              const result = await action()
              if (result?.error) {
                setError(result.error)
                return false
              }
              setDone(true)
              sheet.current?.close()
              router.replace(redirectTo)
            } catch {
              setError('Не удалось выполнить действие. Попробуйте ещё раз.')
              return false
            }
          }}
        >
          <SubmitButton variant="danger" disabled={done}>
            {confirmLabel}
          </SubmitButton>
          <Button variant="secondary" block onClick={() => sheet.current?.close()}>
            Отмена
          </Button>
        </ActivityForm>
      </Sheet>
    </>
  )
}
