import { IconButton } from '@/components/ui/button'
import { PlusIcon } from '@/components/ui/icons'
import { LargeTitle, Screen } from '@/components/ui/layout'
import { listClients } from '@/lib/clients/queries'
import { workspaceDate } from '@/lib/workspace/date'
import { ClientList } from './client-list'

export default async function ClientsPage() {
  const clients = await listClients()

  return (
    <Screen>
      <LargeTitle
        title="Клиенты"
        action={
          <IconButton variant="glass" label="Добавить клиента" href="/clients/new">
            <PlusIcon />
          </IconButton>
        }
      />
      <ClientList clients={clients} today={workspaceDate().iso} />
    </Screen>
  )
}
