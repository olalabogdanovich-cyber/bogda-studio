import { auth } from '@/auth'
import { AccountButton } from '@/components/ui/account'
import { Button } from '@/components/ui/button'
import { ClockIcon, PlusIcon } from '@/components/ui/icons'
import {
  AppHeader,
  BottomAction,
  EmptyState,
  LargeTitle,
  Screen,
  Section,
} from '@/components/ui/layout'
import { Row } from '@/components/ui/row'
import { SectionLink, Stat } from '@/components/ui/stat'
import { VisitRow } from '@/components/visit-row'
import { signOutAction } from '@/lib/auth-actions'
import { countClients } from '@/lib/clients/queries'
import { financePeriod } from '@/lib/payouts/period'
import { employerDebt, financePeriodSummary } from '@/lib/payouts/queries'
import { formatServicePrice } from '@/lib/services/catalog'
import { listVisits } from '@/lib/visits/queries'
import { dayLabel, dayMonthLabel, workspaceDate } from '@/lib/workspace/date'

export default async function Home() {
  const today = workspaceDate().iso
  const [month, latest, clientCount, debt, session] = await Promise.all([
    financePeriodSummary(financePeriod({}, today)),
    listVisits({ limit: 3 }),
    countClients(),
    employerDebt(today),
    auth(),
  ])
  const user = session?.user
  const overpaid = debt.overpaid > BigInt(0)

  return (
    <Screen cta="tabbar">
      <AppHeader
        action={
          user?.email ? (
            <AccountButton
              name={user.name ?? null}
              email={user.email}
              image={user.image ?? null}
              signOutAction={signOutAction}
            />
          ) : undefined
        }
      />

      <LargeTitle title={dayLabel(today, today)} />

      <Stat
        label="Заработок от услуг за месяц"
        value={formatServicePrice(month.accrued)}
        featured
      >
        <Row compact title="Чаевые за месяц" value={formatServicePrice(month.tips)} />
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

      <Section title="Клиенты и посещения">
        <Row compact title="Клиентов в базе" value={String(clientCount)} />
        <Row compact title="Посещений за месяц" value={String(month.visits)} />
      </Section>

      <Section title="Финансы">
        <Row
          href="/payouts/history"
          title="Выплаты за месяц"
          value={formatServicePrice(month.paid)}
        />
        <Row
          href="/payouts"
          title={overpaid ? 'Переплата' : 'Задолженность работодателя'}
          subtitle={
            debt.unpaidSince
              ? `Не оплачено с ${dayMonthLabel(debt.unpaidSince, today)}`
              : 'Долг закрыт'
          }
          value={formatServicePrice(overpaid ? debt.overpaid : debt.outstanding)}
        />
      </Section>

      <BottomAction>
        <Button href="/visits/new" block pill>
          <PlusIcon />
          Новое посещение
        </Button>
      </BottomAction>
    </Screen>
  )
}
