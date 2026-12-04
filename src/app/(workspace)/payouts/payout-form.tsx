'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { DateField, MonthField } from '@/components/ui/date-field'
import { FieldError, FormMessage, InlineField, TextArea } from '@/components/ui/form'
import { BottomAction, Section } from '@/components/ui/layout'
import { SubmitButton } from '@/components/ui/submit-button'
import { createPayout, updatePayout, type PayoutErrors } from '@/lib/payouts/actions'
import { parseServicePrice } from '@/lib/services/catalog'

type PayoutFormProps = {
  id: string
  month: string
  initialDate: string
  existing?: { amountInGrosze: number; note: string | null }
}

const decimalFormat = new Intl.NumberFormat('ru-RU', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function PayoutForm({ id, month, initialDate, existing }: PayoutFormProps) {
  const router = useRouter()
  const [amount, setAmount] = useState(
    existing ? decimalFormat.format(existing.amountInGrosze / 100) : '',
  )
  const [note, setNote] = useState(existing?.note ?? '')
  const [errors, setErrors] = useState<PayoutErrors>({})
  const [saved, setSaved] = useState(false)

  return (
    <ActivityForm
      className="contents"
      noValidate
      action={async (data) => {
        if (saved) return false
        try {
          const result = await (existing ? updatePayout(id, data) : createPayout(id, data))
          if (result.errors) {
            setErrors(result.errors)
            return false
          }
          setSaved(true)
          router.replace(`/payouts?month=${result.month}`)
        } catch {
          setErrors({ form: 'Не удалось сохранить выплату. Попробуйте ещё раз.' })
          return false
        }
      }}
    >
      <Section
        title="Выплата"
        invalid={Boolean(errors.amount || errors.date || errors.month)}
        footer={
          <FieldError id="payout-error">
            {errors.amount ?? errors.date ?? errors.month}
          </FieldError>
        }
      >
        <InlineField
          id="payout-amount"
          name="amount"
          label="Сумма"
          suffix="zł"
          inputMode="decimal"
          placeholder="0,00"
          value={amount}
          aria-invalid={Boolean(errors.amount)}
          aria-describedby={errors.amount ? 'payout-error' : undefined}
          onChange={(event) => setAmount(event.target.value)}
          onBlur={() => {
            const parsed = parseServicePrice(amount)
            if (parsed !== null) setAmount(decimalFormat.format(parsed / 100))
          }}
        />
        <DateField
          initialDate={initialDate}
          label="Дата получения"
          describedBy={errors.date ? 'payout-error' : undefined}
        />
        <MonthField initialMonth={month} label="За какой месяц" />
      </Section>

      <Section
        title="Заметка"
        invalid={Boolean(errors.note)}
        footer={<FieldError id="payout-note-error">{errors.note}</FieldError>}
      >
        <TextArea
          id="payout-note"
          name="note"
          placeholder="Например, аванс или премия"
          maxLength={2000}
          rows={3}
          value={note}
          aria-invalid={Boolean(errors.note)}
          aria-describedby={errors.note ? 'payout-note-error' : undefined}
          onChange={(event) => setNote(event.target.value)}
        />
      </Section>

      <FormMessage>{errors.form}</FormMessage>

      <BottomAction standalone>
        <SubmitButton disabled={saved}>
          {existing ? 'Сохранить изменения' : 'Сохранить выплату'}
        </SubmitButton>
      </BottomAction>
    </ActivityForm>
  )
}
