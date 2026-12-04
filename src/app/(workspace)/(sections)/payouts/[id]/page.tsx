import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayout } from '@/lib/payouts/queries'
import { displayVisitDate } from '@/lib/workspace/date'
import { PayoutForm } from '../payout-form'

export default async function EditPayoutPage({ params }: PageProps<'/payouts/[id]'>) {
  const { id } = await params
  const payout = await getPayout(id)
  if (!payout) notFound()
  const month = payout.periodStart.slice(0, 7)

  return (
    <main className="flex-1 space-y-(--work-gap)">
      <header className="grid justify-items-start gap-4">
        <Link className="work-button" href={`/payouts?month=${month}`}>
          <span aria-hidden="true">←</span> Назад
        </Link>
        <h1 className="work-heading">Исправить выплату</h1>
      </header>
      <PayoutForm
        id={payout.id}
        month={month}
        initialDate={displayVisitDate(payout.receivedDate)}
        existing={payout}
      />
    </main>
  )
}
