'use client'

import { useId, useState, type ReactNode } from 'react'
import { ChevronRightIcon } from './icons'

/**
 * Строка, которая по нажатию раскрывает настройку под собой: значение видно всегда,
 * а менять его нужно редко. highlight выделяет акцентом нестандартное значение.
 */
export function ExpandableRow({
  title,
  subtitle,
  value,
  highlight,
  describedBy,
  defaultOpen = false,
  children,
}: {
  title: ReactNode
  subtitle?: ReactNode
  value?: ReactNode
  highlight?: boolean
  describedBy?: string
  defaultOpen?: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = useId()

  return (
    <>
      <button
        type="button"
        className="ds-row"
        aria-expanded={open}
        aria-controls={panelId}
        aria-describedby={describedBy}
        data-highlight={highlight ? '' : undefined}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="ds-row-main">
          <span className="ds-row-title">{title}</span>
          {subtitle && <span className="ds-row-sub">{subtitle}</span>}
        </span>
        {value && (
          <span className="ds-row-value">
            <span>{value}</span>
          </span>
        )}
        <span className="ds-chevron">
          <ChevronRightIcon />
        </span>
      </button>
      {open && (
        <div id={panelId} className="ds-row-panel">
          {children}
        </div>
      )}
    </>
  )
}
