import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { requireSession } from '@/lib/auth/require-session'
import { payoutMonth } from '@/lib/payouts/month'
import { workspaceDate } from '@/lib/workspace/date'
import { PayoutForm } from '../payout-form'

export default async function NewPayoutPage({ searchParams }: PageProps<'/payouts/new'>) {
  await requireSession()
  const month = payoutMonth((await searchParams).month)

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: `/payouts?month=${month}`, label: 'Отмена', cancel: true }} />
      <LargeTitle title="Новая выплата" />
      <PayoutForm
        id={crypto.randomUUID()}
        month={month}
        initialDate={workspaceDate().numeric}
      />
    </Screen>
  )
}
