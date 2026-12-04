import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { VisitExample } from './visit-example'

export const dynamic = 'force-dynamic'

const visits = [
  { client: 'Анна', service: 'Маникюр', date: '04.12' },
  { client: 'Маша', service: 'Педикюр', date: '03.12' },
  { client: 'Разовый визит', service: 'Маникюр', date: '02.12' },
]

const sections = ['Главная', 'Клиентки', 'История', 'Выплаты']

function HomeExample() {
  return (
    <>
      <main className="flex-1 space-y-(--work-gap)">
        <header className="grid gap-3 border-b border-line pb-5">
          <h1 className="work-masthead">BOGDA</h1>
          <time className="text-sm text-muted" dateTime="2026-12-04">
            Пятница, 4 декабря
          </time>
        </header>

        <Link
          className="work-button work-button-primary w-full"
          href="/design-preview?screen=visit"
        >
          <span className="flex-1 text-left">Новое посещение</span>
          <span aria-hidden="true">+</span>
        </Link>

        <section aria-labelledby="latest-visits">
          <h2 className="work-heading" id="latest-visits">
            Последние посещения
          </h2>
          <ul className="mt-2">
            {visits.map(({ client, service, date }) => (
              <li className="work-row flex items-baseline justify-between gap-3" key={date}>
                <span className="font-medium">{client}</span>
                <span className="text-right text-sm text-muted tabular-nums">
                  {service} · {date}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <nav className="mt-8 border-t border-line pt-2" aria-label="Пример нижнего меню">
        <ul className="grid grid-cols-4 text-center text-xs">
          {sections.map((section) => (
            <li
              aria-current={section === 'Главная' ? 'page' : undefined}
              className="grid min-h-11 place-items-center border-t-2 border-transparent text-muted aria-[current=page]:border-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent"
              key={section}
            >
              {section}
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}

export default async function DesignPreview({ searchParams }: PageProps<'/design-preview'>) {
  if (!(await auth())?.user?.id) redirect('/signin')

  const { screen } = await searchParams

  return (
    <div className="work-shell">
      <div className="app-shell flex flex-col">
        <div className="mb-5 flex min-h-11 items-center justify-between gap-3 text-sm text-muted">
          <span>Предпросмотр</span>
          <Link className="work-button" href="/">
            Закрыть
          </Link>
        </div>

        {screen === 'visit' ? (
          <main className="space-y-(--work-gap) pb-6">
            <header className="grid justify-items-start gap-4">
              <Link className="work-button" href="/design-preview">
                <span aria-hidden="true">←</span> Назад
              </Link>
              <h1 className="work-heading">Новое посещение</h1>
            </header>
            <VisitExample />
          </main>
        ) : (
          <HomeExample />
        )}
      </div>
    </div>
  )
}
