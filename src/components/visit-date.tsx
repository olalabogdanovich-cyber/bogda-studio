'use client'

import { useRef, useState } from 'react'
import { parseVisitDate } from '@/lib/workspace/date'

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const monthFormat = new Intl.DateTimeFormat('ru', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const dayFormat = new Intl.DateTimeFormat('ru', { dateStyle: 'long', timeZone: 'UTC' })

export function VisitDate({
  initialDate,
  error,
  label = 'Дата',
}: {
  initialDate: string
  error?: string
  label?: string
}) {
  const [value, setValue] = useState(initialDate)
  const [month, setMonth] = useState<Date | null>(null)
  const [touched, setTouched] = useState(false)
  const dateInput = useRef<HTMLInputElement>(null)
  const date = parseVisitDate(value)
  const dateError =
    !date &&
    (error ||
      (touched && value.trim() ? 'Введи существующую дату в формате ДД.ММ.ГГГГ.' : undefined))
  const year = month?.getUTCFullYear() ?? 2026
  const monthIndex = month?.getUTCMonth() ?? 11
  const firstDay = new Date(Date.UTC(year, monthIndex, 1))
  const offset = (firstDay.getUTCDay() + 6) % 7
  const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()

  function closeCalendar() {
    dateInput.current?.focus({ preventScroll: true })
    setMonth(null)
  }

  return (
    <div
      className="relative grid gap-1.5 text-sm"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMonth(null)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && month) {
          event.preventDefault()
          closeCalendar()
        }
      }}
    >
      <label htmlFor="visit-date">{label}</label>
      <div className="relative">
        <input
          aria-controls={month ? 'visit-calendar' : undefined}
          aria-describedby={dateError ? 'visit-date-error' : undefined}
          aria-invalid={Boolean(dateError)}
          className="work-input tabular-nums"
          id="visit-date"
          name="date"
          onBlur={() => setTouched(true)}
          onChange={(event) => {
            setTouched(false)
            setValue(event.target.value)
            const enteredDate = parseVisitDate(event.target.value)
            if (month && enteredDate) setMonth(enteredDate)
          }}
          onClick={() => setMonth((current) => current ?? date ?? parseVisitDate(initialDate))}
          onFocus={() => setMonth(date ?? parseVisitDate(initialDate))}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' && !month) {
              event.preventDefault()
              setMonth(date ?? parseVisitDate(initialDate))
            }
          }}
          placeholder="ДД.ММ.ГГГГ"
          ref={dateInput}
          value={value}
        />
        {month && (
          <div
            aria-label="Календарь"
            className="preview-calendar absolute inset-x-0 top-full z-10 mt-2 grid gap-2 shadow-lg"
            id="visit-calendar"
            onPointerDown={(event) => event.preventDefault()}
            role="group"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                aria-label="Предыдущий месяц"
                className="work-button preview-icon-button"
                disabled={year === 1000 && monthIndex === 0}
                onClick={() => setMonth(new Date(Date.UTC(year, monthIndex - 1, 1)))}
                type="button"
              >
                ‹
              </button>
              <p aria-live="polite" className="font-semibold capitalize">
                {monthFormat.format(month)}
              </p>
              <button
                aria-label="Следующий месяц"
                className="work-button preview-icon-button"
                disabled={year === 9999 && monthIndex === 11}
                onClick={() => setMonth(new Date(Date.UTC(year, monthIndex + 1, 1)))}
                type="button"
              >
                ›
              </button>
            </div>
            <div className="grid grid-cols-7 text-center">
              {weekdays.map((day) => (
                <span className="py-2 text-xs text-muted" key={day}>
                  {day}
                </span>
              ))}
              {Array.from({ length: offset }, (_, index) => (
                <span aria-hidden="true" key={`offset-${index}`} />
              ))}
              {Array.from({ length: days }, (_, index) => {
                const day = index + 1
                const calendarDate = new Date(Date.UTC(year, monthIndex, day))
                return (
                  <button
                    aria-label={dayFormat.format(calendarDate)}
                    aria-pressed={date?.getTime() === calendarDate.getTime()}
                    className="preview-calendar-day tabular-nums"
                    key={day}
                    onClick={() => {
                      setValue(
                        `${String(day).padStart(2, '0')}.${String(monthIndex + 1).padStart(2, '0')}.${year}`,
                      )
                      closeCalendar()
                    }}
                    type="button"
                  >
                    {day}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
      {dateError && (
        <p className="text-muted" id="visit-date-error">
          {dateError}
        </p>
      )}
    </div>
  )
}
