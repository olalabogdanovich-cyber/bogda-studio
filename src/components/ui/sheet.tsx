'use client'

import { useId, type ReactNode, type RefObject } from 'react'

/**
 * Выдвижная панель снизу на основе <dialog>: выбор из списка, «Ещё», подтверждение.
 * Открывается через ref.current.showModal(), закрывается тапом по фону, Escape или close().
 */
export function Sheet({
  ref,
  title,
  children,
}: {
  ref: RefObject<HTMLDialogElement | null>
  title: string
  children: ReactNode
}) {
  const titleId = useId()
  return (
    <dialog
      ref={ref}
      className="ds-sheet"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className="ds-sheet-body">
        <div className="ds-grabber" aria-hidden="true" />
        <h2 id={titleId} className="ds-title-2">
          {title}
        </h2>
        <div className="ds-section-stack">{children}</div>
      </div>
    </dialog>
  )
}
