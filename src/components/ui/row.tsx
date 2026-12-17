import Link from 'next/link'
import type { MouseEventHandler, ReactNode } from 'react'
import { CheckIcon, ChevronRightIcon, PersonIcon } from './icons'

type RowProps = {
  id?: string
  title: ReactNode
  subtitle?: ReactNode
  subtitleLines?: ReactNode[]
  meta?: ReactNode
  leading?: ReactNode
  value?: ReactNode
  valueNote?: ReactNode
  /** Ссылка на другой экран: строка получает шеврон. */
  href?: string
  /** Действие на месте, например открыть выдвижную панель. */
  onClick?: MouseEventHandler<HTMLButtonElement>
  chevron?: boolean
  checked?: boolean
  emphasis?: boolean
  compact?: boolean
  selected?: boolean
  disabled?: boolean
  tone?: 'danger' | 'accent'
  label?: string
  describedBy?: string
}

/**
 * Строка списка: слева иконка или аватар, по центру название и подпись, справа значение.
 * Строка, которая открывает другой экран, всегда заканчивается шевроном.
 * tone="danger" — опасное действие по центру строки, tone="accent" — «+ Добавить…».
 */
export function Row({
  id,
  title,
  subtitle,
  subtitleLines,
  meta,
  leading,
  value,
  valueNote,
  href,
  onClick,
  chevron = Boolean(href),
  checked,
  emphasis,
  compact,
  selected,
  disabled,
  tone,
  label,
  describedBy,
}: RowProps) {
  const content = (
    <>
      {leading}
      {tone ? (
        title
      ) : (
        <span className="ds-row-main">
          <span className="ds-row-title">{title}</span>
          {subtitle && <span className="ds-row-sub ds-row-description">{subtitle}</span>}
          {subtitleLines?.map((line, index) => (
            <span key={index} className="ds-row-sub">
              {line}
            </span>
          ))}
          {meta && <span className="ds-row-meta">{meta}</span>}
        </span>
      )}
      {(value || valueNote) && (
        <span className="ds-row-value">
          {value && <span>{value}</span>}
          {valueNote && <span className="ds-row-value-note">{valueNote}</span>}
        </span>
      )}
      {checked && (
        <span className="ds-check">
          <CheckIcon />
        </span>
      )}
      {chevron && (
        <span className="ds-chevron">
          <ChevronRightIcon />
        </span>
      )}
    </>
  )
  const attrs = {
    id,
    className: 'ds-row',
    'aria-label': label,
    'aria-describedby': describedBy,
    'data-leading': leading ? '' : undefined,
    'data-emphasis': emphasis ? '' : undefined,
    'data-size': compact ? 'compact' : undefined,
    'data-selected': selected ? '' : undefined,
    'data-tone': tone,
  }

  if (href) {
    return (
      <Link href={href} {...attrs}>
        {content}
      </Link>
    )
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} disabled={disabled} {...attrs}>
        {content}
      </button>
    )
  }
  return <div {...attrs}>{content}</div>
}

/** Иконка в скруглённом квадрате слева от строки. */
export function RowIcon({ children }: { children: ReactNode }) {
  return <span className="ds-row-icon">{children}</span>
}

/**
 * Аватар клиента с инициалами. own — «мой клиент», золотистый цвет.
 * Без имени — пунктирный кружок разового визита.
 */
export function Avatar({ name, own }: { name: string | null; own?: boolean }) {
  if (!name) {
    return (
      <span className="ds-avatar" data-empty="" aria-hidden="true">
        <PersonIcon size={20} />
      </span>
    )
  }
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase('ru'))
    .join('')
  return (
    <span className="ds-avatar" data-tone={own ? 'own' : undefined} aria-hidden="true">
      {initials}
    </span>
  )
}
