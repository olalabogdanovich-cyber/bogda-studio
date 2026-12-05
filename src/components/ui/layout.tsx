import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChevronLeftIcon } from './icons'

/**
 * Экран. cta говорит, что закреплено внизу:
 * tabbar — нижнее меню и главная кнопка над ним, standalone — только главная кнопка (формы),
 * none — ничего (экран входа). По умолчанию только нижнее меню.
 */
export function Screen({
  cta,
  center,
  children,
}: {
  cta?: 'tabbar' | 'standalone' | 'none'
  center?: boolean
  children: ReactNode
}) {
  return (
    <main className="ds-screen" data-cta={cta} data-center={center ? '' : undefined}>
      {children}
    </main>
  )
}

/**
 * Панель вложенного экрана: уйти с экрана всегда слева, действие над объектом всегда справа.
 * Для просмотра слева «‹ Раздел», для формы слева «Отмена» без шеврона.
 */
export function NavBar({
  back,
  action,
}: {
  back: { href: string; label: string; cancel?: boolean }
  action?: ReactNode
}) {
  return (
    <div className="ds-navbar">
      <Link className="ds-navlink" href={back.href} data-cancel={back.cancel ? '' : undefined}>
        {!back.cancel && <ChevronLeftIcon />}
        {back.label}
      </Link>
      <span />
      {action ?? <span />}
    </div>
  )
}

/** Крупный заголовок экрана. Действие раздела стоит справа на одной линии с заголовком. */
/**
 * Шапка Главной вместо LargeTitle: иконка приложения «B», название BOGDA и действие справа
 * (кружок аккаунта) — по одной линии.
 */
export function BrandWordmark() {
  return (
    <>
      <span className="ds-brand-text">BOGDA</span>
      <span className="ds-brand-logo" role="img" aria-label="BOGDA" />
    </>
  )
}

export function AppHeader({ action }: { action?: ReactNode }) {
  return (
    <header className="ds-header ds-app-header">
      <div className="ds-app-title">
        <span className="ds-app-icon" aria-hidden="true">
          B
        </span>
        <BrandWordmark />
      </div>
      {action}
    </header>
  )
}

export function LargeTitle({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
}) {
  return (
    <header className="ds-header">
      {eyebrow && <p className="ds-eyebrow">{eyebrow}</p>}
      <div className="ds-header-row">
        <h1 className="ds-title-1">{title}</h1>
        {action}
      </div>
      {subtitle && <p className="ds-subhead">{subtitle}</p>}
    </header>
  )
}

/** Группа: заголовок раздела, справа от него сумма или ссылка, ниже карточка. */
export function Section({
  title,
  aside,
  amount,
  id,
  invalid,
  footer,
  children,
}: {
  title?: string
  aside?: ReactNode
  amount?: string
  id?: string
  invalid?: boolean
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="ds-section" id={id}>
      {title && (
        <div className="ds-section-head">
          <h2 className="ds-section-title">{title}</h2>
          {aside && <span className="ds-section-aside">{aside}</span>}
          {amount && <span className="ds-section-aside ds-section-amount">{amount}</span>}
        </div>
      )}
      <Card invalid={invalid}>{children}</Card>
      {footer}
    </section>
  )
}

/** Карточка без заголовка. invalid обводит её красным, когда в ней ошибка. */
export function Card({
  invalid,
  label,
  children,
}: {
  invalid?: boolean
  label?: string
  children: ReactNode
}) {
  return (
    <div
      className="ds-card"
      data-invalid={invalid ? '' : undefined}
      role={label ? 'group' : undefined}
      aria-label={label}
    >
      {children}
    </div>
  )
}

/** Текст внутри карточки, например заметка. */
export function CardText({ children }: { children: ReactNode }) {
  return <div className="ds-card-body ds-prose">{children}</div>
}

/** Пустое или недоступное состояние: иконка, заголовок, пояснение и одно действие. */
export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode
  title: string
  text?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="ds-card">
      <div className="ds-empty">
        <span className="ds-row-icon">{icon}</span>
        <p className="ds-empty-title">{title}</p>
        {text && <p className="ds-subhead">{text}</p>}
        {action}
      </div>
    </div>
  )
}

/** Главное действие экрана, закреплённое внизу. В формах нижнего меню нет: standalone. */
export function BottomAction({
  standalone,
  children,
}: {
  standalone?: boolean
  children: ReactNode
}) {
  return (
    <div className="ds-cta" data-standalone={standalone ? '' : undefined}>
      {children}
    </div>
  )
}

/** Сноска под группой или внизу экрана. */
export function Footnote({ center, children }: { center?: boolean; children: ReactNode }) {
  return (
    <p className="ds-footnote" style={center ? { textAlign: 'center' } : undefined}>
      {children}
    </p>
  )
}
