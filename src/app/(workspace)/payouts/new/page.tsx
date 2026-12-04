import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { requireSession } from '@/lib/auth/require-session'
import { financeHref, financePeriod } from '@/lib/payouts/period'
import { workspaceDate } from '@/lib/workspace/date'
import { PayoutForm } from '../payout-form'

export default async function NewPayoutPage({ searchParams }: PageProps<'/payouts/new'>) {
  await requireSession()
  const today = workspaceDate()
  const back = financeHref(financePeriod(await searchParams, today.iso))

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: back, label: 'Отмена', cancel: true }} />
      <LargeTitle title="Новая выплата" />
      <PayoutForm id={crypto.randomUUID()} initialDate={today.numeric} back={back} />
    </Screen>
  )
}
