import { Button } from '@/components/ui/button'
import { AlertIcon, TagIcon } from '@/components/ui/icons'
import { EmptyState, LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { listClients } from '@/lib/clients/queries'
import { listServices } from '@/lib/services/queries'
import { getPayoutPercent } from '@/lib/settings/queries'
import { listTechniques } from '@/lib/techniques/queries'
import { lastServicesByClient, listMaterials } from '@/lib/visits/queries'
import { workspaceDate } from '@/lib/workspace/date'
import { workspaceTime } from '@/lib/workspace/time'
import { VisitForm } from '../visit-form'

export default async function NewVisitPage({ searchParams }: PageProps<'/visits/new'>) {
  const { from } = await searchParams
  const [clients, catalog, lastServices, defaultPercent, techniqueOptions, materialCatalog] =
    await Promise.all([
      listClients(),
      listServices(),
      lastServicesByClient(),
      getPayoutPercent(),
      listTechniques(),
      listMaterials(),
    ])

  return (
    <Screen cta={catalog?.length ? 'standalone' : 'none'}>
      <NavBar
        back={{ href: from === 'history' ? '/visits' : '/', label: 'Отмена', cancel: true }}
      />
      <LargeTitle title="Новое посещение" />
      {catalog === null ? (
        <EmptyState
          icon={<AlertIcon />}
          title="Каталог пока недоступен"
          text="Попробуйте обновить страницу."
        />
      ) : catalog.length ? (
        <VisitForm
          id={crypto.randomUUID()}
          initialDate={workspaceDate().numeric}
          initialTime={workspaceTime()}
          clients={clients}
          catalog={catalog}
          lastServices={lastServices}
          defaultPercent={defaultPercent}
          techniqueOptions={techniqueOptions}
          materialCatalog={materialCatalog}
        />
      ) : (
        <EmptyState
          icon={<TagIcon />}
          title="В каталоге пока нет услуг"
          text="Чтобы записать посещение, добавьте первую услугу."
          action={
            <Button href="/services/new" variant="secondary">
              Добавить услугу
            </Button>
          }
        />
      )}
    </Screen>
  )
}
