import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { requireSession } from '@/lib/auth/require-session'
import { isTechniqueCategory } from '@/lib/visits/technique'
import { TechniqueForm } from '../technique-form'

export default async function NewTechniquePage({ searchParams }: PageProps<'/techniques/new'>) {
  await requireSession()
  const { category } = await searchParams

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: '/techniques', label: 'Отмена', cancel: true }} />
      <LargeTitle title="Новая технология" />
      <TechniqueForm initialCategory={isTechniqueCategory(category) ? category : undefined} />
    </Screen>
  )
}
