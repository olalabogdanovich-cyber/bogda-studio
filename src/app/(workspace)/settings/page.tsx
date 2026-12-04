import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { getPayoutPercent } from '@/lib/settings/queries'
import { PercentForm } from './percent-form'

export default async function SettingsPage() {
  const percent = await getPayoutPercent()

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: '/payouts', label: 'Отмена', cancel: true }} />
      <LargeTitle title="Процент мастера" />
      <PercentForm initialPercent={percent} />
    </Screen>
  )
}
