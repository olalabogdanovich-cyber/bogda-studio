import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatServicePrice } from '@/lib/services/catalog'
import { getVisit } from '@/lib/visits/queries'
import { displayVisitDate } from '@/lib/workspace/date'
import { DeleteVisitForm } from './delete-visit-form'

export default async function VisitPage({ params }: PageProps<'/visits/[id]'>) {
  const { id } = await params
  const visit = await getVisit(id)
  if (!visit) notFound()

  return (
    <main className="flex-1 space-y-(--work-gap)">
      <header className="grid justify-items-start gap-4">
        <Link className="work-button" href="/visits">
          <span aria-hidden="true">←</span> История
        </Link>
        <h1 className="work-heading">Посещение</h1>
        <div className="grid gap-1">
          <time className="text-sm text-muted tabular-nums" dateTime={visit.date}>
            {displayVisitDate(visit.date)}
          </time>
          {visit.clientId && visit.clientName ? (
            <Link
              className="wrap-break-word text-accent underline underline-offset-2"
              href={`/clients/${visit.clientId}`}
            >
              {visit.clientName}
            </Link>
          ) : (
            <p>Разовый визит</p>
          )}
        </div>
        <Link className="work-button" href={`/visits/${visit.id}/edit`}>
          Редактировать
        </Link>
      </header>

      <section>
        <h2 className="text-lg font-semibold">Услуги</h2>
        <ul className="mt-2" aria-label="Услуги в визите">
          {visit.items.map(({ position, name, unitPriceInGrosze, quantity }) => (
            <li className="work-row flex items-baseline justify-between gap-3" key={position}>
              <span className="min-w-0 wrap-break-word">{name}</span>
              <span className="shrink-0 text-right text-sm text-muted tabular-nums">
                {formatServicePrice(unitPriceInGrosze)} × {quantity}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <dl className="grid gap-2 text-sm">
        <div className="flex justify-between gap-4 font-semibold">
          <dt>Стоимость услуг</dt>
          <dd className="tabular-nums">{formatServicePrice(visit.totalInGrosze)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Чаевые</dt>
          <dd className="tabular-nums">{formatServicePrice(visit.tipsInGrosze)}</dd>
        </div>
      </dl>

      <DeleteVisitForm
        key={`${visit.id}-${visit.revision}`}
        id={visit.id}
        revision={visit.revision}
        date={displayVisitDate(visit.date)}
        clientName={visit.clientName}
      />
    </main>
  )
}
