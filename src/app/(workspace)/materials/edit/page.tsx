import { notFound } from 'next/navigation'
import { ConfirmAction } from '@/components/ui/confirm-action'
import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { archiveMaterial } from '@/lib/materials/actions'
import { getMaterial, materialOriginVisit } from '@/lib/materials/queries'
import { materialHref } from '@/lib/visits/materials'
import { MaterialForm } from '../material-form'

export default async function EditMaterialPage({ searchParams }: PageProps<'/materials/edit'>) {
  const { key, fromVisit } = await searchParams
  const material = await getMaterial(key)
  if (!material) notFound()
  const origin = await materialOriginVisit(material.key, fromVisit)
  const back = materialHref(material.key, origin)

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: back, label: 'Отмена', cancel: true }} />
      <LargeTitle title="Изменить материал" />
      <MaterialForm key={material.key} edit={material} back={back} />
      <ConfirmAction
        label="Убрать из каталога"
        title="Убрать материал из каталога?"
        message={`«${material.name}» исчезнет из каталога и выбора в посещении. В истории он останется.`}
        confirmLabel="Убрать"
        action={archiveMaterial.bind(null, material.key)}
        redirectTo={origin ? back : '/materials'}
      />
    </Screen>
  )
}
