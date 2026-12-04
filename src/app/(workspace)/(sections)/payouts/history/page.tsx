import { NoteIcon, WalletIcon } from '@/components/ui/icons'
import { EmptyState, LargeTitle, NavBar, Screen, Section } from '@/components/ui/layout'
import { Row, RowIcon } from '@/components/ui/row'
import { financeHref, financePeriod } from '@/lib/payouts/period'
import { listPayouts } from '@/lib/payouts/queries'
import { formatServicePrice } from '@/lib/services/catalog'
import { dayLabel, rowDayLabel, workspaceDate } from '@/lib/workspace/date'
import { FinancePeriodPicker } from '../finance-period-picker'

export default async function PayoutHistoryPage({
  searchParams,
}: PageProps<'/payouts/history'>) {
  const today = workspaceDate().iso
  const period = financePeriod(await searchParams, today)
  const payouts = await listPayouts(period)

  return (
    <Screen>
      <NavBar back={{ href: financeHref(period), label: 'Финансы' }} />
      <LargeTitle title="Выплаты работодателя" />
      <FinancePeriodPicker
        key={financeHref(period, '/payouts/history')}
        period={period}
        today={today}
        pathname="/payouts/history"
      />
      {payouts.length > 0 ? (
        <Section>
          {payouts.map(({ id, amountInGrosze, receivedDate, note }) => (
            <Row
              key={id}
              href={financeHref(period, `/payouts/${id}`)}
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
          title="За этот период выплат пока нет"
          text="Добавить выплату можно в разделе «Финансы»."
        />
      )}
    </Screen>
  )
}
