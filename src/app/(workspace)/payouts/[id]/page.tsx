import { notFound } from 'next/navigation'
import { ConfirmAction } from '@/components/ui/confirm-action'
import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { deletePayout } from '@/lib/payouts/actions'
import { getPayout } from '@/lib/payouts/queries'
import { formatServicePrice } from '@/lib/services/catalog'
import { dayMonthLabel, displayVisitDate } from '@/lib/workspace/date'
import { PayoutForm } from '../payout-form'

export default async function EditPayoutPage({ params }: PageProps<'/payouts/[id]'>) {
  const { id } = await params
  const payout = await getPayout(id)
  if (!payout) notFound()

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: '/payouts', label: 'Отмена', cancel: true }} />
      <LargeTitle title="Исправить выплату" />
      <PayoutForm
        id={payout.id}
        initialDate={displayVisitDate(payout.receivedDate)}
        existing={payout}
      />
      <ConfirmAction
        label="Удалить выплату"
        title="Удалить выплату?"
        message={`Выплата ${formatServicePrice(payout.amountInGrosze)} от ${dayMonthLabel(payout.receivedDate)} исчезнет, долг работодателя пересчитается.`}
        confirmLabel="Удалить"
        action={deletePayout.bind(null, payout.id)}
        redirectTo="/payouts"
      />
    </Screen>
  )
}
