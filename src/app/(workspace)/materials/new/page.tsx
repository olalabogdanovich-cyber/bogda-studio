import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { requireSession } from '@/lib/auth/require-session'
import { isMaterialCategory } from '@/lib/visits/materials'
import { MaterialForm } from '../material-form'

export default async function NewMaterialPage({ searchParams }: PageProps<'/materials/new'>) {
  await requireSession()
  const { category } = await searchParams
  return (
    <Screen cta="standalone">
      <NavBar back={{ href: '/materials', label: 'Отмена', cancel: true }} />
      <LargeTitle title="Новый материал" />
      <MaterialForm initialCategory={isMaterialCategory(category) ? category : undefined} />
    </Screen>
  )
}
