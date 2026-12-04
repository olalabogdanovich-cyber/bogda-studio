'use client'

import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react'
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
 * С initialTime подпись строки — время («в 14:20»), а в панели есть барабан часов и минут;
 * после выбора дня панель остаётся открытой. В форму уходят ДД.ММ.ГГГГ (name) и ЧЧ:ММ (timeName).
 */
export function DateField({
  initialDate,
  initialTime,
  label,
  name = 'date',
  timeName = 'time',
  describedBy,
}: {
  /** ДД.ММ.ГГГГ */
  initialDate: string
  /** ЧЧ:ММ */
  initialTime?: string
  label?: string
  name?: string
  timeName?: string
  describedBy?: string
}) {
  const today = workspaceDate().iso
  const [iso, setIso] = useState(() => visitDateToIso(initialDate) ?? today)
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(iso.slice(0, 7))
  const [manual, setManual] = useState(displayVisitDate(iso))
  const [time, setTime] = useState(initialTime ?? '')
  const withTime = initialTime !== undefined

  function pick(next: string) {
    setIso(next)
    setManual(displayVisitDate(next))
    setMonth(next.slice(0, 7))
    if (!withTime) setOpen(false)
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
      <input type="hidden" name={name} value={displayVisitDate(iso)} />
      {withTime && <input type="hidden" name={timeName} value={time} />}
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
            {[label, withTime ? `в ${time}` : displayVisitDate(iso)]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </span>
        <span className="ds-chevron">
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
          {withTime && (
            <div className="ds-calendar-time">
              <span className="ds-subhead">Время</span>
              <TimeWheel value={time} onChange={setTime} />
            </div>
          )}
          <label className="ds-calendar-manual">
            <span className="ds-subhead">
              {withTime ? 'Ввести дату вручную' : 'Ввести вручную'}
            </span>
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
    </>
  )
}

const pad = (value: number) => String(value).padStart(2, '0')
const itemHeightOf = (column: HTMLElement) =>
  column.querySelector<HTMLElement>('[role="option"]')?.offsetHeight ?? 36

/** Колонка барабана: прокрутка, перетаскивание мышью, нажатие, стрелки и набор числа. */
function WheelColumn({
  label,
  count,
  value,
  onChange,
}: {
  label: string
  count: number
  value: number
  onChange: (value: number) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const initial = useRef(value)
  // Куда едет плавная прокрутка после колёсика, мыши, нажатия или клавиш. Пока она едет,
  // промежуточные строки не выбираются.
  const target = useRef<number | null>(null)
  const targetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const wheel = useRef({ at: 0, delta: 0, stepAt: 0, stepped: false })
  const drag = useRef<{ y: number; top: number; pointer: number; moved: boolean } | null>(null)
  const typed = useRef({ text: '', at: 0 })
  const id = useId()

  function select(index: number) {
    const column = ref.current
    const next = Math.max(0, Math.min(count - 1, index))
    target.current = next
    clearTimeout(targetTimer.current)
    targetTimer.current = setTimeout(() => (target.current = null), 700)
    onChange(next)
    column?.scrollTo({ top: next * itemHeightOf(column), behavior: 'smooth' })
  }

  const step = (direction: number) => select((target.current ?? value) + direction)

  // Колёсико и тачпад: шаг на одну строку. Первый шаг жеста — сразу, следующие — не чаще
  // чем раз в 100 мс и через каждые 80 px, чтобы разгон тачпада не пролистывал полчаса.
  const onWheel = useEffectEvent((event: WheelEvent) => {
    if (!event.deltaY) return
    event.preventDefault()
    const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY
    const state = wheel.current
    if (event.timeStamp - state.at > 160) Object.assign(state, { delta: 0, stepped: false })
    state.at = event.timeStamp
    state.delta += delta
    const ready = state.stepped
      ? Math.abs(state.delta) >= 80 && event.timeStamp - state.stepAt >= 100
      : Math.abs(state.delta) >= 4
    if (!ready) return
    step(Math.sign(state.delta))
    Object.assign(state, { delta: 0, stepped: true, stepAt: event.timeStamp })
  })

  // Колонка открывается на выбранном значении.
  useLayoutEffect(() => {
    const column = ref.current
    if (column) column.scrollTop = initial.current * itemHeightOf(column)
  }, [])

  useEffect(() => {
    const column = ref.current
    if (!column) return
    const listener = (event: WheelEvent) => onWheel(event)
    column.addEventListener('wheel', listener, { passive: false })
    return () => {
      column.removeEventListener('wheel', listener)
      clearTimeout(targetTimer.current)
    }
  }, [])

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current
    drag.current = null
    if (!state?.moved) return
    const column = event.currentTarget
    delete column.dataset.dragging
    select(Math.round(column.scrollTop / itemHeightOf(column)))
  }

  return (
    <div
      ref={ref}
      className="ds-wheel-column"
      role="listbox"
      aria-label={label}
      aria-activedescendant={`${id}-${value}`}
      tabIndex={0}
      title="Прокрутите, потяните или наберите число"
      onScroll={(event) => {
        const column = event.currentTarget
        const height = itemHeightOf(column)
        if (target.current !== null) {
          if (Math.abs(column.scrollTop - target.current * height) < 2) target.current = null
          return
        }
        const index = Math.round(column.scrollTop / height)
        if (index !== value && index >= 0 && index < count) onChange(index)
      }}
      onTouchStart={() => (target.current = null)}
      onPointerDown={(event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return
        const { clientY: y, pointerId: pointer, currentTarget } = event
        drag.current = { y, top: currentTarget.scrollTop, pointer, moved: false }
      }}
      onPointerMove={(event) => {
        const state = drag.current
        if (!state) return
        const shift = event.clientY - state.y
        if (!state.moved && Math.abs(shift) < 4) return
        const column = event.currentTarget
        if (!state.moved) {
          state.moved = true
          target.current = null
          column.setPointerCapture(state.pointer)
          column.dataset.dragging = ''
        }
        column.scrollTop = state.top - shift
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={(event) => {
        if (/^\d$/.test(event.key)) {
          event.preventDefault()
          const recent = event.timeStamp - typed.current.at < 1200
          let text = recent ? typed.current.text + event.key : event.key
          if (text.length > 2 || Number(text) >= count) text = event.key
          typed.current = { text, at: event.timeStamp }
          select(Number(text))
          return
        }
        const moves: Record<string, () => void> = {
          ArrowDown: () => step(1),
          ArrowUp: () => step(-1),
          PageDown: () => step(5),
          PageUp: () => step(-5),
          Home: () => select(0),
          End: () => select(count - 1),
        }
        if (!moves[event.key]) return
        event.preventDefault()
        moves[event.key]()
      }}
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          id={`${id}-${index}`}
          className="ds-wheel-item"
          role="option"
          aria-selected={index === value}
          onClick={() => select(index)}
        >
          {pad(index)}
        </div>
      ))}
    </div>
  )
}

/** Время барабаном: часы 00–23 и минуты 00–59, выбранная строка подсвечена. */
function TimeWheel({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const hour = Number(value.slice(0, 2)) || 0
  const minute = Number(value.slice(3, 5)) || 0
  return (
    <div className="ds-wheel" role="group" aria-label={`Время ${value}`}>
      <WheelColumn
        label="Часы"
        count={24}
        value={hour}
        onChange={(next) => onChange(`${pad(next)}:${pad(minute)}`)}
      />
      <span className="ds-wheel-colon" aria-hidden="true">
        :
      </span>
      <WheelColumn
        label="Минуты"
        count={60}
        value={minute}
        onChange={(next) => onChange(`${pad(hour)}:${pad(next)}`)}
      />
    </div>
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
