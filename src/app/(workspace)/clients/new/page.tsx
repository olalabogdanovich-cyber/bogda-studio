import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { requireSession } from '@/lib/auth/require-session'
import { ClientForm } from '../client-form'

export default async function NewClientPage() {
  await requireSession()

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: '/clients', label: 'Отмена', cancel: true }} />
      <LargeTitle title="Новая клиентка" />
      <ClientForm />
    </Screen>
  )
}
