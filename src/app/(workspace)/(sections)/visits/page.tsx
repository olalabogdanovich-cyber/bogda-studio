import { IconButton } from '@/components/ui/button'
import { ClockIcon, PlusIcon } from '@/components/ui/icons'
import { EmptyState, LargeTitle, Screen, Section } from '@/components/ui/layout'
import { MonthSummary } from '@/components/ui/stat'
import { VisitRow } from '@/components/visit-row'
import { visitAccrual } from '@/lib/payouts/percent'
import { formatServicePrice } from '@/lib/services/catalog'
import { listVisits, type VisitSummary } from '@/lib/visits/queries'
import {
  dayLabel,
  isMonthKey,
  monthTitle,
  shiftMonth,
  workspaceDate,
} from '@/lib/workspace/date'
import { plural, visitWords } from '@/lib/workspace/plural'

export default async function HistoryPage({ searchParams }: PageProps<'/visits'>) {
  const today = workspaceDate().iso
  const current = today.slice(0, 7)
  const requested = (await searchParams).month
  const month = isMonthKey(requested) ? requested : current
  const visits = await listVisits({ month })

  const days = new Map<string, VisitSummary[]>()
  for (const visit of visits) days.set(visit.date, [...(days.get(visit.date) ?? []), visit])
  const sum = (list: VisitSummary[], key: 'totalInGrosze' | 'tipsInGrosze') =>
    list.reduce((total, visit) => total + visit[key], 0)
  const accrued = visits.reduce(
    (total, visit) => total + visitAccrual(visit.totalInGrosze, visit.payoutPercent),
    0,
  )

  return (
    <Screen>
      <LargeTitle
        title="История"
        action={
          <IconButton variant="glass" label="Новое посещение" href="/visits/new?from=history">
            <PlusIcon />
          </IconButton>
        }
      />

      <MonthSummary
        label={monthTitle(month)}
        note={plural(visits.length, visitWords)}
        prevHref={`/visits?month=${shiftMonth(month, -1)}`}
        nextHref={`/visits?month=${shiftMonth(month, 1)}`}
        figures={[
          { label: 'Моя часть', value: formatServicePrice(accrued), featured: true },
          { label: 'Стоимость услуг', value: formatServicePrice(sum(visits, 'totalInGrosze')) },
          { label: 'Чаевые', value: formatServicePrice(sum(visits, 'tipsInGrosze')) },
        ]}
      />

      {visits.length === 0 ? (
        <EmptyState
          icon={<ClockIcon />}
          title="В этом месяце посещений нет"
          text="Записанные посещения появятся здесь, сгруппированные по дням."
        />
      ) : (
        [...days].map(([date, list]) => (
          <Section
            key={date}
            title={dayLabel(date, today)}
            amount={formatServicePrice(sum(list, 'totalInGrosze'))}
          >
            {list.map((visit) => (
              <VisitRow key={visit.id} visit={visit} today={today} />
            ))}
          </Section>
        ))
      )}
    </Screen>
  )
}
