import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChevronLeftIcon } from './icons'

/**
 * Экран. cta говорит, что закреплено внизу:
 * tabbar — нижнее меню и главная кнопка над ним, standalone — только главная кнопка (формы),
 * none — ничего (экран входа). По умолчанию только нижнее меню.
 * Фон с тканью общий для всех экранов.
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
      <div className="ds-screen-backdrop" aria-hidden="true">
        <div className="ds-screen-glass" />
      </div>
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
      <Link className="ds-navlink" href={back.href}>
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
  return <span className="ds-brand-logo" role="img" aria-label="BOGDA" />
}

export function AppHeader({ action }: { action?: ReactNode }) {
  return (
    <header className="ds-header ds-app-header">
      <div className="ds-app-title">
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

/** Открытая секция с заголовком и необязательной суммой или действием. */
export function Section({
  title,
  aside,
  amount,
  id,
  invalid,
  describedBy,
  footer,
  children,
}: {
  title?: string
  aside?: ReactNode
  amount?: string
  id?: string
  invalid?: boolean
  describedBy?: string
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="ds-section" id={id} aria-label={title} aria-describedby={describedBy}>
      {title && (
        <div className="ds-section-head">
          <h2 className="ds-section-title">{title}</h2>
          {aside && <span className="ds-section-aside">{aside}</span>}
          {amount && <span className="ds-section-aside ds-section-amount">{amount}</span>}
        </div>
      )}
      <Group invalid={invalid}>{children}</Group>
      {footer}
    </section>
  )
}

/** Подгруппа строк внутри Section с заголовком третьего уровня. */
export function Subsection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ds-subsection">
      <h3 className="ds-subsection-title">{title}</h3>
      {children}
    </div>
  )
}

/** Открытая группа без заголовка. invalid выделяет группу с ошибкой. */
export function Group({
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
      className="ds-group"
      data-invalid={invalid ? '' : undefined}
      role={label ? 'group' : undefined}
      aria-label={label}
    >
      {children}
    </div>
  )
}

/** Многострочный текст внутри группы, например заметка. */
export function GroupText({ children }: { children: ReactNode }) {
  return <div className="ds-group-body ds-prose">{children}</div>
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
    <div className="ds-empty">
      <span className="ds-row-icon">{icon}</span>
      <p className="ds-empty-title">{title}</p>
      {text && <p className="ds-subhead">{text}</p>}
      {action}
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
