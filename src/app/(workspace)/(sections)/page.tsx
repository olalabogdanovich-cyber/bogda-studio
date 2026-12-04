import { Button } from '@/components/ui/button'
import { ClockIcon, PlusIcon, WalletIcon } from '@/components/ui/icons'
import { BottomAction, EmptyState, LargeTitle, Screen, Section } from '@/components/ui/layout'
import { Row, RowIcon } from '@/components/ui/row'
import { SectionLink, Stat } from '@/components/ui/stat'
import { VisitRow } from '@/components/visit-row'
import { monthlyPayouts } from '@/lib/payouts/queries'
import { formatServicePrice } from '@/lib/services/catalog'
import { listVisits } from '@/lib/visits/queries'
import { monthTitle, weekdayLabel, workspaceDate, dayMonthLabel } from '@/lib/workspace/date'

export default async function Home() {
  const today = workspaceDate().iso
  const month = today.slice(0, 7)
  const [todays, latest, { summary }] = await Promise.all([
    listVisits({ date: today }),
    listVisits({ limit: 3 }),
    monthlyPayouts(month),
  ])
  const servicesTotal = todays.reduce((sum, visit) => sum + visit.totalInGrosze, 0)
  const tipsTotal = todays.reduce((sum, visit) => sum + visit.tipsInGrosze, 0)

  return (
    <Screen cta="tabbar">
      <LargeTitle
        eyebrow="BOGDA"
        title="Сегодня"
        subtitle={`${weekdayLabel(today)}, ${dayMonthLabel(today, today)}`}
      />

      <Stat label="Стоимость услуг за день" value={formatServicePrice(servicesTotal)}>
        <Row compact title="Посещений" value={String(todays.length)} />
        <Row compact title="Чаевые" value={formatServicePrice(tipsTotal)} />
      </Stat>

      {latest.length > 0 ? (
        <Section
          title="Последние посещения"
          aside={<SectionLink href="/visits">Все</SectionLink>}
        >
          {latest.map((visit) => (
            <VisitRow key={visit.id} visit={visit} showDate today={today} />
          ))}
        </Section>
      ) : (
        <EmptyState
          icon={<ClockIcon />}
          title="Пока нет посещений"
          text="Сохранённые посещения появятся здесь и в истории."
        />
      )}

      <Section title="Выплаты">
        <Row
          href={`/payouts?month=${month}`}
          leading={
            <RowIcon>
              <WalletIcon />
            </RowIcon>
          }
          title={monthTitle(month)}
          subtitle={summary.overpaid > BigInt(0) ? 'Переплата' : 'Осталось получить'}
          value={formatServicePrice(
            summary.overpaid > BigInt(0) ? summary.overpaid : summary.outstanding,
          )}
        />
      </Section>

      <BottomAction>
        <Button href="/visits/new" block>
          <PlusIcon />
          Новое посещение
        </Button>
      </BottomAction>
    </Screen>
  )
}
