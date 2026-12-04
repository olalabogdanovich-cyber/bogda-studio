'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

const sections = [
  { href: '/', label: 'Главная' },
  { href: '/clients', label: 'Клиентки' },
  { href: '/visits', label: 'История' },
]

const moreSections = [
  { href: '/services', label: 'Услуги и цены' },
  { href: '/payouts', label: 'Выплаты' },
]

const panelItemClass =
  'grid min-h-11 w-full place-items-center border-t-2 border-transparent text-muted hover:bg-surface data-[active=true]:border-accent data-[active=true]:font-semibold data-[active=true]:text-accent'

export function AppNav() {
  const pathname = usePathname()
  const [openedPath, setOpenedPath] = useState<string | null>(null)
  const open = openedPath === pathname
  const moreActive = moreSections.some(
    ({ href }) => href === pathname || pathname.startsWith(`${href}/`),
  )
  const menuId = useId()
  const menu = useRef<HTMLLIElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) {
        setOpenedPath(null)
      }
    }

    function dismissWithEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpenedPath(null)
        trigger.current?.focus()
      }
    }

    function dismissOnHistoryChange() {
      setOpenedPath(null)
    }

    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissWithEscape)
    window.addEventListener('popstate', dismissOnHistoryChange)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissWithEscape)
      window.removeEventListener('popstate', dismissOnHistoryChange)
    }
  }, [open])

  return (
    <nav
      aria-label="Разделы приложения"
      className="mt-6 border-t border-line bg-background pt-2"
    >
      <ul className="grid grid-cols-4 text-center text-xs">
        {sections.map(({ href, label }) => (
          <li key={href}>
            <Link
              aria-current={pathname === href ? 'page' : undefined}
              className={panelItemClass}
              data-active={
                pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))
              }
              href={href}
              onClick={() => setOpenedPath(null)}
            >
              {label}
            </Link>
          </li>
        ))}
        <li className="relative" ref={menu}>
          <button
            aria-controls={menuId}
            aria-expanded={open}
            className={panelItemClass}
            data-active={moreActive}
            onClick={() => setOpenedPath(open ? null : pathname)}
            ref={trigger}
            type="button"
          >
            <span>
              <span aria-hidden="true">⋯ </span>Ещё
            </span>
          </button>
          <ul
            className="absolute right-0 bottom-full z-20 mb-2 max-h-[50dvh] w-44 overflow-y-auto rounded-md border border-line bg-surface p-1 text-left text-sm shadow-lg"
            hidden={!open}
            id={menuId}
          >
            {moreSections.map(({ href, label }) => (
              <li key={href}>
                <Link
                  aria-current={pathname === href ? 'page' : undefined}
                  className="flex min-h-11 items-center rounded-sm px-3 hover:bg-background focus-visible:-outline-offset-2 aria-[current=page]:font-semibold aria-[current=page]:text-accent"
                  href={href}
                  onClick={() => setOpenedPath(null)}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </li>
      </ul>
    </nav>
  )
}
