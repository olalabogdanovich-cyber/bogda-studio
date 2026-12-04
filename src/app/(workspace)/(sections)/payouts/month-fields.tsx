'use client'

import { useId, useState } from 'react'

const months = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
]

export function MonthFields({
  initialMonth,
  label = 'Месяц',
  error,
}: {
  initialMonth: string
  label?: string
  error?: string
}) {
  const id = useId()
  const [year, setYear] = useState(initialMonth.slice(0, 4))
  const [month, setMonth] = useState(initialMonth.slice(5))

  return (
    <div className="grid gap-1.5">
      <div className="grid grid-cols-[minmax(0,1fr)_5.25rem] gap-2 text-sm">
        <div className="grid gap-1.5">
          <label htmlFor={`${id}-month`}>{label}</label>
          <select
            aria-describedby={error ? `${id}-error` : undefined}
            aria-invalid={Boolean(error)}
            className="work-input"
            id={`${id}-month`}
            onChange={(event) => setMonth(event.target.value)}
            value={month}
          >
            {months.map((text, index) => {
              const value = String(index + 1).padStart(2, '0')
              return (
                <option key={value} value={value}>
                  {text}
                </option>
              )
            })}
          </select>
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={`${id}-year`}>Год</label>
          <input
            aria-describedby={error ? `${id}-error` : undefined}
            aria-invalid={Boolean(error)}
            className="work-input tabular-nums"
            id={`${id}-year`}
            inputMode="numeric"
            maxLength={4}
            onChange={(event) => setYear(event.target.value.replace(/[^0-9]/g, ''))}
            value={year}
          />
        </div>
      </div>
      <input type="hidden" name="month" value={`${year}-${month}`} />
      {error && (
        <p className="text-sm" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
