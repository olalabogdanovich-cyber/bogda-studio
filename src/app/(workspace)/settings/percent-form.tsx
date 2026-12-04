'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { FieldError, FormMessage, Hint, InlineField } from '@/components/ui/form'
import { BottomAction, Section } from '@/components/ui/layout'
import { SubmitButton } from '@/components/ui/submit-button'
import { updatePayoutPercent, type SettingsErrors } from '@/lib/settings/actions'

export function PercentForm({ initialPercent }: { initialPercent: number }) {
  const router = useRouter()
  const [percent, setPercent] = useState(String(initialPercent))
  const [errors, setErrors] = useState<SettingsErrors>({})

  return (
    <ActivityForm
      className="contents"
      noValidate
      action={async (data) => {
        const result = await updatePayoutPercent(data)
        if (result.errors) {
          setErrors(result.errors)
          return false
        }
        router.replace('/payouts')
      }}
    >
      <Section
        title="По умолчанию"
        invalid={Boolean(errors.percent)}
        footer={
          <>
            <Hint>
              Подставляется в новые посещения. Сохранённые посещения сохраняют свой процент, его
              можно изменить в самом посещении. Для услуг вне кассы ставьте 100%.
            </Hint>
            <FieldError id="percent-error">{errors.percent}</FieldError>
          </>
        }
      >
        <InlineField
          id="payout-percent"
          name="payoutPercent"
          label="Процент мастера"
          suffix="%"
          inputMode="numeric"
          maxLength={3}
          value={percent}
          aria-invalid={Boolean(errors.percent)}
          aria-describedby={errors.percent ? 'percent-error' : undefined}
          onChange={(event) => setPercent(event.target.value)}
        />
      </Section>

      <FormMessage>{errors.form}</FormMessage>

      <BottomAction standalone>
        <SubmitButton>Сохранить процент</SubmitButton>
      </BottomAction>
    </ActivityForm>
  )
}
