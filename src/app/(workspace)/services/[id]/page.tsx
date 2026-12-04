import { notFound } from 'next/navigation'
import { ConfirmAction } from '@/components/ui/confirm-action'
import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { archiveService } from '@/lib/services/actions'
import { getService } from '@/lib/services/queries'
import { ServiceForm } from '../service-form'

export default async function EditServicePage({ params }: PageProps<'/services/[id]'>) {
  const { id } = await params
  const service = await getService(id)
  if (!service) notFound()
  const back = `/services#${service.category}`

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: back, label: 'Отмена', cancel: true }} />
      <LargeTitle title="Изменить услугу" />
      <ServiceForm edit={service} />
      <ConfirmAction
        label="Убрать из каталога"
        title="Убрать услугу из каталога?"
        message={`«${service.name}» исчезнет из каталога и из формы посещения. Сохранённые посещения сохранят её название и цену.`}
        confirmLabel="Убрать"
        action={archiveService.bind(null, service.id)}
        redirectTo={back}
      />
    </Screen>
  )
}
