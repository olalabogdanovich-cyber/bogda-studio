import Link from 'next/link'
import { formatServicePrice } from '@/lib/services/catalog'
import type { VisitSummary } from '@/lib/visits/queries'
import { displayVisitDate } from '@/lib/workspace/date'

export function VisitList({ visits, empty }: { visits: VisitSummary[]; empty: string }) {
  if (visits.length === 0) return <p className="work-row mt-2 text-sm text-muted">{empty}</p>

  return (
    <ul className="mt-2" aria-label="Список посещений">
      {visits.map(({ id, date, clientName, totalInGrosze }) => (
        <li className="work-row" key={id}>
          <Link
            className="flex items-start justify-between gap-3 hover:underline"
            href={`/visits/${id}`}
          >
            <span className="min-w-0 wrap-break-word font-medium">
              {clientName ?? 'Разовый визит'}
            </span>
            <span className="shrink-0 text-right text-sm tabular-nums">
              {formatServicePrice(totalInGrosze)}
              <time className="block text-xs text-muted" dateTime={date}>
                {displayVisitDate(date)}
              </time>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
