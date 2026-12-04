import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { requireSession } from '@/lib/auth/require-session'
import { isServiceCategory } from '@/lib/services/catalog'
import { ServiceForm } from '../service-form'

export default async function NewServicePage({ searchParams }: PageProps<'/services/new'>) {
  await requireSession()
  const { category: requestedCategory } = await searchParams
  const category = isServiceCategory(requestedCategory) ? requestedCategory : undefined

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: '/services', label: 'Отмена', cancel: true }} />
      <LargeTitle title="Новая услуга" />
      <ServiceForm initialCategory={category} />
    </Screen>
  )
}
