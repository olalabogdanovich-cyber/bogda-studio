import { notFound } from 'next/navigation'
import { AlertIcon } from '@/components/ui/icons'
import { EmptyState, LargeTitle, NavBar, Screen } from '@/components/ui/layout'
import { listClients } from '@/lib/clients/queries'
import { listServices } from '@/lib/services/queries'
import { getPayoutPercent } from '@/lib/settings/queries'
import { listTechniques } from '@/lib/techniques/queries'
import { getVisit, listMaterials } from '@/lib/visits/queries'
import { displayVisitDate } from '@/lib/workspace/date'
import { shortTime } from '@/lib/workspace/time'
import { VisitForm } from '../../visit-form'

export default async function EditVisitPage({ params }: PageProps<'/visits/[id]/edit'>) {
  const { id } = await params
  const visit = await getVisit(id)
  if (!visit) notFound()
  const [clients, catalog, defaultPercent, techniqueOptions, materialCatalog] =
    await Promise.all([
      listClients(),
      listServices(),
      getPayoutPercent(),
      listTechniques(),
      listMaterials(),
    ])

  return (
    <Screen cta={catalog === null ? 'none' : 'standalone'}>
      <NavBar back={{ href: `/visits/${visit.id}`, label: 'Отмена', cancel: true }} />
      <LargeTitle title="Изменить посещение" />
      {catalog === null ? (
        <EmptyState
          icon={<AlertIcon />}
          title="Каталог пока недоступен"
          text="Попробуйте обновить страницу."
        />
      ) : (
        <VisitForm
          key={`${visit.id}-${visit.revision}`}
          id={visit.id}
          initialDate={displayVisitDate(visit.date)}
          initialTime={shortTime(visit.time)}
          clients={clients}
          catalog={catalog}
          defaultPercent={defaultPercent}
          techniqueOptions={techniqueOptions}
          materialCatalog={materialCatalog}
          edit={{
            revision: visit.revision,
            client:
              visit.clientId && visit.clientName
                ? { id: visit.clientId, name: visit.clientName }
                : null,
            items: visit.items,
            totalInGrosze: visit.totalInGrosze,
            tipsInGrosze: visit.tipsInGrosze,
            payoutPercent: visit.payoutPercent,
            techniques: visit.techniques,
            coatingDefects: visit.coatingDefects,
            coatingNote: visit.coatingNote,
            materials: visit.materials,
          }}
        />
      )}
    </Screen>
  )
}
