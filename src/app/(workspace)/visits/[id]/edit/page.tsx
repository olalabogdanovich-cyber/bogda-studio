import Link from 'next/link'
import { notFound } from 'next/navigation'
import { listClients } from '@/lib/clients/queries'
import { listServices } from '@/lib/services/queries'
import { getVisit } from '@/lib/visits/queries'
import { displayVisitDate } from '@/lib/workspace/date'
import { VisitForm } from '../../visit-form'

export default async function EditVisitPage({ params }: PageProps<'/visits/[id]/edit'>) {
  const { id } = await params
  const visit = await getVisit(id)
  if (!visit) notFound()
  const [clients, catalog] = await Promise.all([listClients(), listServices()])

  return (
    <main className="space-y-(--work-gap) pb-6">
      <header className="grid justify-items-start gap-4">
        <Link className="work-button" href={`/visits/${visit.id}`}>
          <span aria-hidden="true">←</span> Назад
        </Link>
        <h1 className="work-heading">Редактировать посещение</h1>
      </header>
      {catalog === null ? (
        <p role="status" className="text-sm text-muted">
          Каталог пока недоступен. Попробуй обновить страницу.
        </p>
      ) : (
        <VisitForm
          key={`${visit.id}-${visit.revision}`}
          id={visit.id}
          initialDate={displayVisitDate(visit.date)}
          clients={clients}
          catalog={catalog}
          edit={{
            revision: visit.revision,
            client:
              visit.clientId && visit.clientName
                ? { id: visit.clientId, name: visit.clientName }
                : null,
            items: visit.items,
            totalInGrosze: visit.totalInGrosze,
            tipsInGrosze: visit.tipsInGrosze,
          }}
        />
      )}
    </main>
  )
}
