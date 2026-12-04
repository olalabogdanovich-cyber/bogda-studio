import Link from 'next/link'
import { requireSession } from '@/lib/auth/require-session'
import { payoutMonth } from '@/lib/payouts/month'
import { workspaceDate } from '@/lib/workspace/date'
import { PayoutForm } from '../payout-form'

export default async function NewPayoutPage({ searchParams }: PageProps<'/payouts/new'>) {
  await requireSession()
  const month = payoutMonth((await searchParams).month)

  return (
    <main className="flex-1 space-y-(--work-gap)">
      <header className="grid justify-items-start gap-4">
        <Link className="work-button" href={`/payouts?month=${month}`}>
          <span aria-hidden="true">←</span> Назад
        </Link>
        <h1 className="work-heading">Добавить выплату</h1>
      </header>
      <PayoutForm
        id={crypto.randomUUID()}
        month={month}
        initialDate={workspaceDate().numeric}
      />
    </main>
  )
}
