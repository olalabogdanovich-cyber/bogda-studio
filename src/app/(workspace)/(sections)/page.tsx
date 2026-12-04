import Link from 'next/link'
import { BuildFooter } from '@/components/build-footer'
import { SignOut } from '@/components/sign-out'
import { VisitList } from '@/components/visit-list'
import { listVisits } from '@/lib/visits/queries'
import { workspaceDate } from '@/lib/workspace/date'

export default async function Home() {
  const visits = await listVisits({ limit: 3 })
  const date = workspaceDate()

  return (
    <>
      <main className="flex-1 space-y-(--work-gap)">
        <header className="grid gap-3 border-b border-line pb-5">
          <h1 className="work-masthead">BOGDA</h1>
          <time className="text-sm text-muted first-letter:uppercase" dateTime={date.iso}>
            {date.heading}
          </time>
        </header>

        <Link className="work-button work-button-primary w-full" href="/visits/new">
          <span className="flex-1 text-left">Новое посещение</span>
          <span aria-hidden="true">+</span>
        </Link>

        <section aria-labelledby="latest-visits">
          <h2 className="work-heading" id="latest-visits">
            Последние посещения
          </h2>
          <VisitList visits={visits} empty="Здесь появятся сохранённые посещения." />
        </section>
      </main>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
        <SignOut />
        <BuildFooter />
      </div>
    </>
  )
}
