'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { ActivityForm } from '@/components/activity'
import { Button } from '@/components/ui/button'
import {
  ClockIcon,
  ExitIcon,
  HomeIcon,
  MoreIcon,
  PercentIcon,
  PersonIcon,
  RefreshIcon,
  SparkIcon,
  TagIcon,
  WalletIcon,
} from '@/components/ui/icons'
import { Card, Footnote } from '@/components/ui/layout'
import { Row, RowIcon } from '@/components/ui/row'
import { Sheet } from '@/components/ui/sheet'
import { SubmitButton } from '@/components/ui/submit-button'
import { ThemeSwitch } from '@/components/ui/theme'
import { signOutAction } from '@/lib/auth-actions'

const tabs = [
  { href: '/', label: 'Главная', icon: <HomeIcon size={26} /> },
  { href: '/clients', label: 'Клиенты', icon: <PersonIcon size={26} /> },
  { href: '/visits', label: 'Посещения', icon: <ClockIcon size={26} /> },
  { href: '/payouts', label: 'Финансы', icon: <WalletIcon size={26} /> },
]

const moreSections = [
  { href: '/services', label: 'Услуги и цены', icon: <TagIcon /> },
  { href: '/materials', label: 'Материалы', icon: <TagIcon /> },
  { href: '/techniques', label: 'Технологии', icon: <SparkIcon /> },
]

const isWithin = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

/** Нижнее меню разделов. «Ещё» открывает панель с остальными разделами и настройками. */
export function AppTabBar({
  version,
  payoutPercent,
}: {
  version?: string
  payoutPercent: number
}) {
  const pathname = usePathname()
  const more = useRef<HTMLDialogElement>(null)
  const signOut = useRef<HTMLDialogElement>(null)
  const moreActive =
    isWithin(pathname, '/settings') || moreSections.some(({ href }) => isWithin(pathname, href))

  // Переход по ссылке из панели закрывает её.
  useEffect(() => {
    more.current?.close()
    signOut.current?.close()
  }, [pathname])

  return (
    <>
      <nav className="ds-tabbar" aria-label="Разделы приложения">
        <ul>
          {tabs.map(({ href, label, icon }) => (
            <li key={href}>
              <Link
                className="ds-tab"
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                data-active={isWithin(pathname, href) ? '' : undefined}
              >
                {icon}
                {label}
              </Link>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="ds-tab"
              aria-haspopup="dialog"
              data-active={moreActive ? '' : undefined}
              onClick={() => more.current?.showModal()}
            >
              <MoreIcon size={26} />
              Ещё
            </button>
          </li>
        </ul>
      </nav>

      <Sheet ref={more} title="Ещё">
        <Card>
          {moreSections.map(({ href, label, icon }) => (
            <Row key={href} href={href} leading={<RowIcon>{icon}</RowIcon>} title={label} />
          ))}
        </Card>

        <section className="ds-section">
          <div className="ds-section-head">
            <h3 className="ds-section-title">Расчёт</h3>
          </div>
          <Card>
            <Row
              href="/settings"
              leading={
                <RowIcon>
                  <PercentIcon />
                </RowIcon>
              }
              title="Процент мастера"
              subtitle="Для новых посещений"
              value={`${payoutPercent}%`}
            />
          </Card>
        </section>

        <section className="ds-section">
          <div className="ds-section-head">
            <h3 className="ds-section-title">Оформление</h3>
          </div>
          <Card>
            <ThemeSwitch />
          </Card>
        </section>

        <Card>
          <Row
            leading={
              <RowIcon>
                <RefreshIcon />
              </RowIcon>
            }
            title="Обновить приложение"
            subtitle={version ? `Сборка ${version}` : undefined}
            onClick={() => window.location.reload()}
          />
          <Row
            leading={
              <RowIcon>
                <ExitIcon />
              </RowIcon>
            }
            title="Выйти из аккаунта"
            onClick={() => {
              more.current?.close()
              signOut.current?.showModal()
            }}
          />
        </Card>
        <Footnote center>BOGDA · приватная CRM для nail-студии</Footnote>
      </Sheet>

      <Sheet ref={signOut} title="Выйти из аккаунта?">
        <p className="ds-subhead">Чтобы вернуться, понадобится снова войти через Google.</p>
        <ActivityForm action={signOutAction} className="ds-stack">
          <SubmitButton variant="danger">Выйти</SubmitButton>
          <Button variant="secondary" block onClick={() => signOut.current?.close()}>
            Отмена
          </Button>
        </ActivityForm>
      </Sheet>
    </>
  )
}
