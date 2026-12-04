import Link from 'next/link'
import type { MouseEventHandler, ReactNode } from 'react'
import { CheckIcon, ChevronRightIcon, PersonIcon } from './icons'

type RowProps = {
  title: ReactNode
  subtitle?: ReactNode
  /** Только для stacked: подпись из нескольких строк, каждая в одну строку на всю ширину. */
  subtitleLines?: ReactNode[]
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
  /**
   * Значение в одной строке с названием, подпись под ними на всю ширину (subtitle или
   * subtitleLines — каждая строка в одну строку), valueNote — мелкая строка снизу.
   */
  stacked?: boolean
  selected?: boolean
  disabled?: boolean
  tone?: 'danger' | 'accent'
  label?: string
}

/**
 * Строка списка: слева иконка или аватар, по центру название и подпись, справа значение.
 * Строка, которая открывает другой экран, всегда заканчивается шевроном.
 * tone="danger" — опасное действие по центру строки, tone="accent" — «+ Добавить…».
 */
export function Row({
  title,
  subtitle,
  subtitleLines,
  leading,
  value,
  valueNote,
  href,
  onClick,
  chevron = Boolean(href),
  checked,
  emphasis,
  compact,
  stacked,
  selected,
  disabled,
  tone,
  label,
}: RowProps) {
  const content = (
    <>
      {leading}
      {tone ? (
        title
      ) : stacked ? (
        <span className="ds-row-main">
          <span className="ds-row-line">
            <span className="ds-row-title">{title}</span>
            {value && <strong className="ds-row-amount">{value}</strong>}
          </span>
          {subtitle && <span className="ds-row-sub">{subtitle}</span>}
          {subtitleLines?.map((line, index) => (
            <span key={index} className="ds-row-sub">
              {line}
            </span>
          ))}
          {valueNote && <span className="ds-row-meta">{valueNote}</span>}
        </span>
      ) : (
        <span className="ds-row-main">
          <span className="ds-row-title">{title}</span>
          {subtitle && <span className="ds-row-sub">{subtitle}</span>}
        </span>
      )}
      {!stacked && (value || valueNote) && (
        <span className="ds-row-value">
          {value && <strong>{value}</strong>}
          {valueNote && <span>{valueNote}</span>}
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
    className: 'ds-row',
    'aria-label': label,
    'data-leading': leading ? '' : undefined,
    'data-emphasis': emphasis ? '' : undefined,
    'data-size': compact ? 'compact' : undefined,
    'data-layout': stacked ? 'stacked' : undefined,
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
