'use client'

import { ActivityForm } from '@/components/activity'
import { SubmitButton } from '@/components/submit-button'
import { signOutAction } from '@/lib/auth-actions'

export function SignOut() {
  return (
    <ActivityForm
      action={signOutAction}
      onSubmit={(event) => {
        if (!window.confirm('Выйти из аккаунта?')) event.preventDefault()
      }}
      className="text-center"
    >
      <SubmitButton className="text-sm font-medium text-muted hover:bg-surface">
        Выйти
      </SubmitButton>
    </ActivityForm>
  )
}
