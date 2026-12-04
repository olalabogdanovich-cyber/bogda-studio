import Link from 'next/link'
import { displayPayoutMonth, payoutMonth } from '@/lib/payouts/month'
import { monthlyPayouts } from '@/lib/payouts/queries'
import { formatServicePrice } from '@/lib/services/catalog'
import { displayVisitDate } from '@/lib/workspace/date'
import { MonthFields } from './month-fields'

export default async function PayoutsPage({ searchParams }: PageProps<'/payouts'>) {
  const month = payoutMonth((await searchParams).month)
  const { payouts, summary } = await monthlyPayouts(month)
  const amounts = [
    { label: 'Начислено за услуги', value: summary.accrued },
    { label: 'Получено от работодателя', value: summary.paid },
    { label: 'Чаевые', value: summary.tips },
  ]

  return (
    <main className="flex-1 space-y-(--work-gap)">
      <h1 className="work-heading">Выплаты</h1>
      <form action="/payouts" className="flex flex-wrap items-end gap-2" method="get">
        <div className="min-w-0 flex-1">
          <MonthFields initialMonth={month} key={month} />
        </div>
        <button className="work-button" type="submit">
          Показать
        </button>
      </form>

      <section aria-labelledby="payout-summary" className="space-y-3">
        <h2 className="text-lg font-semibold first-letter:uppercase" id="payout-summary">
          {displayPayoutMonth(month)}
        </h2>
        <dl className="grid gap-3 text-sm tabular-nums">
          <div className="grid gap-1 border-y border-line py-3">
            <dt>Осталось получить</dt>
            <dd className="text-2xl font-semibold text-accent">
              {formatServicePrice(summary.outstanding)}
            </dd>
          </div>
          {amounts.map(({ label, value }) => (
            <div className="flex justify-between gap-3" key={label}>
              <dt>{label}</dt>
              <dd className="shrink-0">{formatServicePrice(value)}</dd>
            </div>
          ))}
          {summary.overpaid > BigInt(0) && (
            <div className="flex justify-between gap-3">
              <dt>Переплата</dt>
              <dd className="shrink-0">{formatServicePrice(summary.overpaid)}</dd>
            </div>
          )}
        </dl>
      </section>

      <Link
        className="work-button work-button-primary w-full"
        href={`/payouts/new?month=${month}`}
      >
        <span className="flex-1 text-left">Добавить выплату</span>
        <span aria-hidden="true">+</span>
      </Link>

      <section aria-labelledby="payout-list-heading">
        <h2 className="text-lg font-semibold" id="payout-list-heading">
          Полученные выплаты
        </h2>
        {payouts.length > 0 ? (
          <ul aria-label="Список выплат" className="mt-2">
            {payouts.map(({ id, amountInGrosze, receivedDate, note }) => (
              <li className="work-row" key={id}>
                <Link
                  aria-label={`Исправить выплату от ${displayVisitDate(receivedDate)} на ${formatServicePrice(amountInGrosze)}`}
                  className="flex items-start justify-between gap-3 hover:underline"
                  href={`/payouts/${id}`}
                >
                  <span className="min-w-0">
                    <time className="text-sm tabular-nums" dateTime={receivedDate}>
                      {displayVisitDate(receivedDate)}
                    </time>
                    {note && (
                      <span className="mt-1 block wrap-break-word text-sm text-muted">
                        {note}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-right font-medium tabular-nums">
                    {formatServicePrice(amountInGrosze)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="work-row text-sm text-muted">За этот месяц пока нет выплат.</p>
        )}
      </section>
    </main>
  )
}
