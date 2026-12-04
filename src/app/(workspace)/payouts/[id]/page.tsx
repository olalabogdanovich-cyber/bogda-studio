import { notFound } from 'next/navigation'
import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { getPayout } from '@/lib/payouts/queries'
import { displayVisitDate } from '@/lib/workspace/date'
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
    </Screen>
  )
}
