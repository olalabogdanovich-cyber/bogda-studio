import { notFound } from 'next/navigation'
import { LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { getClient } from '@/lib/clients/queries'
import { ClientForm } from '../../client-form'

export default async function EditClientPage({ params }: PageProps<'/clients/[id]/edit'>) {
  const { id } = await params
  const client = await getClient(id)
  if (!client) notFound()

  return (
    <Screen cta="standalone">
      <NavBar back={{ href: `/clients/${client.id}`, label: 'Отмена', cancel: true }} />
      <LargeTitle title="Изменить карточку" />
      <ClientForm
        edit={{ id: client.id, name: client.name, note: client.note, isOwn: client.isOwn }}
      />
    </Screen>
  )
}
