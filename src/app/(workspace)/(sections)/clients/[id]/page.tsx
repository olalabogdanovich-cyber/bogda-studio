import Link from 'next/link'
import { notFound } from 'next/navigation'
import { VisitList } from '@/components/visit-list'
import { getClient } from '@/lib/clients/queries'
import { listVisits } from '@/lib/visits/queries'

export default async function ClientPage({ params }: PageProps<'/clients/[id]'>) {
  const { id } = await params
  const client = await getClient(id)
  if (!client) notFound()
  const visits = await listVisits({ clientId: client.id })

  return (
    <main className="flex-1 space-y-(--work-gap)">
      <header className="grid justify-items-start gap-4">
        <Link className="work-button" href="/clients">
          <span aria-hidden="true">←</span> Клиентки
        </Link>
        <h1 className="work-heading wrap-break-word">{client.name}</h1>
      </header>
      {client.note && (
        <section>
          <h2 className="text-lg font-semibold">Заметка</h2>
          <p className="mt-2 whitespace-pre-wrap wrap-break-word text-muted">{client.note}</p>
        </section>
      )}
      <section>
        <h2 className="text-lg font-semibold">Посещения</h2>
        <VisitList visits={visits} empty="У клиентки пока нет сохранённых посещений." />
      </section>
    </main>
  )
}
