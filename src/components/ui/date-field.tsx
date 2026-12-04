'use client'

import { useState } from 'react'
import {
  dayLabel,
  displayVisitDate,
  monthTitle,
  shiftMonth,
  visitDateToIso,
  workspaceDate,
} from '@/lib/workspace/date'
import { IconButton } from './button'
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from './icons'
import { RowIcon } from './row'

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

/**
 * Дата в карточке: строка «Сегодня, 4 декабря» раскрывает календарь с ручным вводом.
 * В форму уходит ДД.ММ.ГГГГ через скрытое поле name.
 */
export function DateField({
  initialDate,
  label,
  name = 'date',
  describedBy,
}: {
  /** ДД.ММ.ГГГГ */
  initialDate: string
  label?: string
  name?: string
  describedBy?: string
}) {
  const today = workspaceDate().iso
  const [iso, setIso] = useState(() => visitDateToIso(initialDate) ?? today)
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(iso.slice(0, 7))
  const [manual, setManual] = useState(displayVisitDate(iso))

  function pick(next: string) {
    setIso(next)
    setManual(displayVisitDate(next))
    setMonth(next.slice(0, 7))
    setOpen(false)
  }

  function applyManual() {
    const next = visitDateToIso(manual)
    if (next) pick(next)
    else setManual(displayVisitDate(iso))
  }

  const [year, monthNumber] = month.split('-').map(Number)
  const firstWeekday = (new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() + 6) % 7
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()

  return (
    <>
      <button
        type="button"
        className="ds-row"
        data-leading=""
        aria-expanded={open}
        aria-describedby={describedBy}
        onClick={() => setOpen((value) => !value)}
      >
        <RowIcon>
          <CalendarIcon />
        </RowIcon>
        <span className="ds-row-main">
          <span className="ds-row-title">{dayLabel(iso, today)}</span>
          <span className="ds-row-sub">
            {label ? `${label} · ${displayVisitDate(iso)}` : displayVisitDate(iso)}
          </span>
        </span>
        <span className="ds-chevron" style={{ rotate: open ? '90deg' : undefined }}>
          <ChevronRightIcon />
        </span>
      </button>

      {open && (
        <div className="ds-calendar" role="group" aria-label="Календарь">
          <div className="ds-calendar-head">
            <span aria-live="polite">{monthTitle(month)}</span>
            <span>
              <IconButton
                plain
                label="Предыдущий месяц"
                onClick={() => setMonth(shiftMonth(month, -1))}
              >
                <ChevronLeftIcon />
              </IconButton>
              <IconButton
                plain
                label="Следующий месяц"
                onClick={() => setMonth(shiftMonth(month, 1))}
              >
                <ChevronRightIcon size={24} />
              </IconButton>
            </span>
          </div>
          <div className="ds-calendar-grid">
            {weekdays.map((day) => (
              <abbr key={day}>{day}</abbr>
            ))}
            {Array.from({ length: firstWeekday }, (_, index) => (
              <span key={`gap-${index}`} aria-hidden="true" />
            ))}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = `${month}-${String(index + 1).padStart(2, '0')}`
              return (
                <button
                  key={day}
                  type="button"
                  className="ds-day"
                  aria-pressed={day === iso}
                  aria-label={dayLabel(day, today)}
                  data-today={day === today ? '' : undefined}
                  onClick={() => pick(day)}
                >
                  {index + 1}
                </button>
              )
            })}
          </div>
          <label className="ds-calendar-manual">
            <span className="ds-subhead">Ввести вручную</span>
            <input
              className="ds-field-input"
              inputMode="numeric"
              placeholder="ДД.ММ.ГГГГ"
              value={manual}
              onChange={(event) => setManual(event.target.value)}
              onBlur={applyManual}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  applyManual()
                }
              }}
            />
          </label>
        </div>
      )}
      <input type="hidden" name={name} value={displayVisitDate(iso)} />
    </>
  )
}

/** Месяц в карточке: «Декабрь 2026» со стрелками. В форму уходит ГГГГ-ММ через name. */
export function MonthField({
  initialMonth,
  label,
  name = 'month',
}: {
  initialMonth: string
  label: string
  name?: string
}) {
  const [month, setMonth] = useState(initialMonth)
  return (
    <div className="ds-row" data-leading="">
      <input type="hidden" name={name} value={month} />
      <RowIcon>
        <CalendarIcon />
      </RowIcon>
      <span className="ds-row-main">
        <span className="ds-row-title">{monthTitle(month)}</span>
        <span className="ds-row-sub">{label}</span>
      </span>
      <IconButton
        plain
        label="Предыдущий месяц"
        onClick={() => setMonth(shiftMonth(month, -1))}
      >
        <ChevronLeftIcon />
      </IconButton>
      <IconButton plain label="Следующий месяц" onClick={() => setMonth(shiftMonth(month, 1))}>
        <ChevronRightIcon size={24} />
      </IconButton>
    </div>
  )
}
