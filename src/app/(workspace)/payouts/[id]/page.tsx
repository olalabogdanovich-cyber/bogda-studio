import { notFound } from 'next/navigation'
import { ConfirmAction } from '@/components/ui/confirm-action'
import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { deletePayout } from '@/lib/payouts/actions'
import { getPayout } from '@/lib/payouts/queries'
import { formatServicePrice } from '@/lib/services/catalog'
import { dayMonthLabel, displayVisitDate, monthTitle } from '@/lib/workspace/date'
import { PayoutForm } from '../payout-form'

export default async function EditPayoutPage({ params }: PageProps<'/payouts/[id]'>) {
  const { id } = await params
  const payout = await getPayout(id)
  if (!payout) notFound()
  const month = payout.periodStart.slice(0, 7)

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: `/payouts?month=${month}`, label: 'Отмена', cancel: true }} />
      <LargeTitle title="Исправить выплату" />
      <PayoutForm
        id={payout.id}
        month={month}
        initialDate={displayVisitDate(payout.receivedDate)}
        existing={payout}
      />
      <ConfirmAction
        label="Удалить выплату"
        title="Удалить выплату?"
        message={`Выплата ${formatServicePrice(payout.amountInGrosze)} от ${dayMonthLabel(payout.receivedDate)} исчезнет, остаток за ${monthTitle(month).toLocaleLowerCase('ru')} пересчитается.`}
        confirmLabel="Удалить"
        action={deletePayout.bind(null, payout.id)}
        redirectTo={`/payouts?month=${month}`}
      />
    </Screen>
  )
}
