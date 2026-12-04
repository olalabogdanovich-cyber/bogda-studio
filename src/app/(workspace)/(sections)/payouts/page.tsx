import { IconButton } from '@/components/ui/button'
import { NoteIcon, PlusIcon, WalletIcon } from '@/components/ui/icons'
import { EmptyState, Footnote, LargeTitle, Screen, Section } from '@/components/ui/layout'
import { Row, RowIcon } from '@/components/ui/row'
import { MonthSummary, Stat } from '@/components/ui/stat'
import { payoutMonth } from '@/lib/payouts/month'
import { getPayoutPercent } from '@/lib/settings/queries'
import { monthlyPayouts } from '@/lib/payouts/queries'
import { formatServicePrice } from '@/lib/services/catalog'
import {
  dayLabel,
  monthTitle,
  rowDayLabel,
  shiftMonth,
  workspaceDate,
} from '@/lib/workspace/date'
import { payoutWords, plural } from '@/lib/workspace/plural'

export default async function PayoutsPage({ searchParams }: PageProps<'/payouts'>) {
  const month = payoutMonth((await searchParams).month)
  const [{ payouts, summary }, payoutPercent] = await Promise.all([
    monthlyPayouts(month),
    getPayoutPercent(),
  ])
  const today = workspaceDate().iso
  const overpaid = summary.overpaid > BigInt(0)

  return (
    <Screen>
      <LargeTitle
        title="Выплаты"
        action={
          <IconButton label="Добавить выплату" href={`/payouts/new?month=${month}`}>
            <PlusIcon />
          </IconButton>
        }
      />

      <MonthSummary
        label={monthTitle(month)}
        note={payouts.length ? plural(payouts.length, payoutWords) : 'Выплат пока нет'}
        prevHref={`/payouts?month=${shiftMonth(month, -1)}`}
        nextHref={`/payouts?month=${shiftMonth(month, 1)}`}
      />

      <Stat
        label={overpaid ? 'Переплата' : 'Осталось получить'}
        value={formatServicePrice(overpaid ? summary.overpaid : summary.outstanding)}
        tone="accent"
      >
        <Row compact title="Начислено за услуги" value={formatServicePrice(summary.accrued)} />
        <Row
          compact
          title="Получено от работодателя"
          value={formatServicePrice(summary.paid)}
        />
        <Row compact title="Чаевые" value={formatServicePrice(summary.tips)} />
      </Stat>
      <Footnote>
        Начисление — процент мастера от стоимости услуг каждого посещения. Для новых посещений
        сейчас {payoutPercent}%, процент меняется в «Ещё». Чаевые учитываются отдельно.
      </Footnote>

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
          title="За этот месяц выплат нет"
          text="Добавьте выплату, когда получите деньги от работодателя."
        />
      )}
    </Screen>
  )
}
