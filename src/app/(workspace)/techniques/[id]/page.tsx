import { notFound } from 'next/navigation'
import { ConfirmAction } from '@/components/ui/confirm-action'
import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { archiveTechnique } from '@/lib/techniques/actions'
import { getTechnique } from '@/lib/techniques/queries'
import { TechniqueForm } from '../technique-form'

export default async function EditTechniquePage({ params }: PageProps<'/techniques/[id]'>) {
  const { id } = await params
  const technique = await getTechnique(id)
  if (!technique) notFound()
  const back = `/techniques#${technique.category}`

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: back, label: 'Отмена', cancel: true }} />
      <LargeTitle title="Изменить технологию" />
      <TechniqueForm
        edit={{ id: technique.id, name: technique.name, category: technique.category }}
      />
      <ConfirmAction
        label="Убрать из списка"
        title="Убрать технологию из списка?"
        message={`«${technique.name}» исчезнет из выбора в посещении. Сохранённые посещения сохранят её название.`}
        confirmLabel="Убрать"
        action={archiveTechnique.bind(null, technique.id)}
        redirectTo={back}
      />
    </Screen>
  )
}
