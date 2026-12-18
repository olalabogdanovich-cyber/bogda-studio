import Link from 'next/link'
import type { ReactNode } from 'react'
import { IconButton } from './button'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'
import { Group } from './layout'

/**
 * Сводка: подпись, крупная сумма, ниже строки расшифровки (Row compact).
 * tone="accent" выделяет сумму акцентом, например «Осталось получить».
 */
export function Stat({
  label,
  value,
  note,
  tone,
  featured,
  children,
}: {
  label: string
  value: string
  note?: ReactNode
  tone?: 'accent'
  featured?: boolean
  children?: ReactNode
}) {
  return (
    <Group>
      <div className="ds-stat">
        <span className="ds-subhead">{label}</span>
        <span
          className="ds-stat-value"
          data-tone={tone}
          data-featured={featured ? '' : undefined}
        >
          {value}
        </span>
        {note && <span className="ds-footnote">{note}</span>}
      </div>
      {children}
    </Group>
  )
}

/**
 * Переключатель месяца со сводкой: ‹ Декабрь 2026 › и значения под ним.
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
  figures?: { label: string; value: string; featured?: boolean }[]
}) {
  return (
    <Group>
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
        <div className="ds-split" data-three={figures.length === 3 ? '' : undefined}>
          {figures.map((figure) => (
            <div key={figure.label} data-featured={figure.featured ? '' : undefined}>
              <span className="ds-footnote">{figure.label}</span>
              <strong>{figure.value}</strong>
            </div>
          ))}
        </div>
      )}
    </Group>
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
