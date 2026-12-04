import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { requireSession } from '@/lib/auth/require-session'
import { workspaceDate } from '@/lib/workspace/date'
import { PayoutForm } from '../payout-form'

export default async function NewPayoutPage() {
  await requireSession()

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: '/payouts', label: 'Отмена', cancel: true }} />
      <LargeTitle title="Новая выплата" />
      <PayoutForm id={crypto.randomUUID()} initialDate={workspaceDate().numeric} />
    </Screen>
  )
}
