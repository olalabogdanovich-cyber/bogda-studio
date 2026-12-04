import Link from 'next/link'
import type { ReactNode } from 'react'
import { IconButton } from './button'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'

/**
 * Сводка: подпись, крупная сумма, ниже строки расшифровки (Row compact).
 * tone="accent" выделяет сумму акцентом, например «Осталось получить».
 */
export function Stat({
  label,
  value,
  note,
  tone,
  children,
}: {
  label: string
  value: string
  note?: ReactNode
  tone?: 'accent'
  children?: ReactNode
}) {
  return (
    <div className="ds-card">
      <div className="ds-stat">
        <span className="ds-subhead">{label}</span>
        <span className="ds-stat-value ds-amount" data-tone={tone}>
          {value}
        </span>
        {note && <span className="ds-footnote">{note}</span>}
      </div>
      {children}
    </div>
  )
}

/**
 * Переключатель месяца со сводкой: ‹ Декабрь 2026 › и две цифры под ним.
 * Ссылка null выключает стрелку.
 */
export function MonthSummary({
  label,
  note,
  prevHref,
  nextHref,
  figures,
}: {
  label: string
  note?: ReactNode
  prevHref: string | null
  nextHref: string | null
  figures?: { label: string; value: string }[]
}) {
  return (
    <div className="ds-card">
      <div className="ds-month">
        <IconButton plain label="Предыдущий месяц" href={prevHref}>
          <ChevronLeftIcon />
        </IconButton>
        <div>
          <div className="ds-row-title first-letter:uppercase">{label}</div>
          {note && <div className="ds-footnote">{note}</div>}
        </div>
        <IconButton plain label="Следующий месяц" href={nextHref}>
          <ChevronRightIcon size={24} />
        </IconButton>
      </div>
      {figures && figures.length > 0 && (
        <div className="ds-split">
          {figures.map((figure) => (
            <div key={figure.label}>
              <span className="ds-footnote">{figure.label}</span>
              <strong>{figure.value}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/** Ссылка внутри заголовка раздела, например «Все» справа от «Последние посещения». */
export function SectionLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href}>{children}</Link>
}

/** Изменение к прошлому периоду: «↑ 12% к ноябрю». Без базы для сравнения не показывается. */
export function TrendNote({ percent, against }: { percent: number | null; against: string }) {
  if (percent === null) return null
  const direction = percent > 0 ? 'up' : percent < 0 ? 'down' : 'flat'
  const arrow = direction === 'up' ? '↑' : direction === 'down' ? '↓' : '→'
  return (
    <span className="ds-trend" data-direction={direction}>
      {arrow} {Math.abs(percent)}% {against}
    </span>
  )
}
