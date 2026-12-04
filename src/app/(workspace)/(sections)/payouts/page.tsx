import { IconButton } from '@/components/ui/button'
import { NoteIcon, PlusIcon, WalletIcon } from '@/components/ui/icons'
import { EmptyState, Footnote, LargeTitle, Screen, Section } from '@/components/ui/layout'
import { Row, RowIcon } from '@/components/ui/row'
import { Stat } from '@/components/ui/stat'
import { employerDebt, incomeByPeriod, listPayouts } from '@/lib/payouts/queries'
import { formatServicePrice } from '@/lib/services/catalog'
import { getPayoutPercent } from '@/lib/settings/queries'
import { dayLabel, dayMonthLabel, rowDayLabel, workspaceDate } from '@/lib/workspace/date'
import { IncomeChart } from './income-chart'

export default async function PayoutsPage() {
  const today = workspaceDate().iso
  const [debt, payouts, payoutPercent, weeks, months] = await Promise.all([
    employerDebt(),
    listPayouts(),
    getPayoutPercent(),
    incomeByPeriod('week', today),
    incomeByPeriod('month', today),
  ])
  const overpaid = debt.overpaid > BigInt(0)

  return (
    <Screen>
      <LargeTitle
        title="Выплаты"
        action={
          <IconButton label="Добавить выплату" href="/payouts/new">
            <PlusIcon />
          </IconButton>
        }
      />

      <Stat
        label={overpaid ? 'Переплата' : 'Долг работодателя'}
        value={formatServicePrice(overpaid ? debt.overpaid : debt.outstanding)}
        tone="accent"
        note={
          debt.unpaidSince
            ? `Не оплачены посещения с ${dayMonthLabel(debt.unpaidSince, today)}`
            : 'Долг закрыт'
        }
      >
        <Row compact title="Моя часть за всё время" value={formatServicePrice(debt.accrued)} />
        <Row compact title="Получено за всё время" value={formatServicePrice(debt.paid)} />
      </Stat>
      <Footnote>
        Моя часть — процент от стоимости услуг каждого посещения. Для новых посещений сейчас{' '}
        {payoutPercent}%, процент меняется в «Ещё». Выплаты засчитываются за посещения по
        порядку дат. Чаевые в долг не входят.
      </Footnote>

      <IncomeChart weeks={weeks} months={months} />

      {payouts.length > 0 ? (
        <Section title="Полученные выплаты">
          {payouts.map(({ id, amountInGrosze, receivedDate, note }) => (
            <Row
              key={id}
              href={`/payouts/${id}`}
              label={`Исправить выплату: ${dayLabel(receivedDate, today)}, ${formatServicePrice(amountInGrosze)}`}
              leading={<RowIcon>{note ? <NoteIcon /> : <WalletIcon />}</RowIcon>}
              title={rowDayLabel(receivedDate, today)}
              subtitle={note ?? undefined}
              value={formatServicePrice(amountInGrosze)}
            />
          ))}
        </Section>
      ) : (
        <EmptyState
          icon={<WalletIcon />}
          title="Выплат пока нет"
          text="Добавьте выплату, когда получите деньги от работодателя."
        />
      )}
    </Screen>
  )
}
