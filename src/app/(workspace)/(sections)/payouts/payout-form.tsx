'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { SubmitButton } from '@/components/submit-button'
import { VisitDate } from '@/components/visit-date'
import { createPayout, updatePayout, type PayoutErrors } from '@/lib/payouts/actions'
import { MonthFields } from './month-fields'

type PayoutFormProps = {
  id: string
  month: string
  initialDate: string
  existing?: { amountInGrosze: number; note: string | null }
}

export function PayoutForm({ id, month, initialDate, existing }: PayoutFormProps) {
  const router = useRouter()
  const [amount, setAmount] = useState(
    existing ? (existing.amountInGrosze / 100).toFixed(2).replace('.', ',') : '',
  )
  const [note, setNote] = useState(existing?.note ?? '')
  const [errors, setErrors] = useState<PayoutErrors>({})
  const [saved, setSaved] = useState(false)

  return (
    <ActivityForm
      className="grid gap-4"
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
          setErrors({ form: 'Не удалось сохранить выплату. Попробуй ещё раз.' })
          return false
        }
      }}
    >
      <div className="grid gap-1.5 text-sm">
        <label htmlFor="payout-amount">Сумма выплаты, zł</label>
        <input
          aria-describedby={errors.amount ? 'payout-amount-error' : undefined}
          aria-invalid={Boolean(errors.amount)}
          className="work-input tabular-nums"
          id="payout-amount"
          inputMode="decimal"
          name="amount"
          onChange={(event) => setAmount(event.target.value)}
          required
          value={amount}
        />
        {errors.amount && (
          <p id="payout-amount-error" role="alert">
            {errors.amount}
          </p>
        )}
      </div>

      <VisitDate initialDate={initialDate} label="Дата получения" error={errors.date} />
      <MonthFields initialMonth={month} label="Расчётный месяц" error={errors.month} />

      <div className="grid gap-1.5 text-sm">
        <label htmlFor="payout-note">Заметка</label>
        <textarea
          aria-describedby={errors.note ? 'payout-note-error' : undefined}
          aria-invalid={Boolean(errors.note)}
          className="work-input"
          id="payout-note"
          maxLength={2000}
          name="note"
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          value={note}
        />
        {errors.note && (
          <p id="payout-note-error" role="alert">
            {errors.note}
          </p>
        )}
      </div>
      {errors.form && (
        <p className="text-sm" role="alert">
          {errors.form}
        </p>
      )}
      <SubmitButton className="work-button work-button-primary w-full" disabled={saved}>
        {existing ? 'Сохранить изменения' : 'Сохранить выплату'}
      </SubmitButton>
    </ActivityForm>
  )
}
