import Link from 'next/link'
import { listClients } from '@/lib/clients/queries'
import { listServices } from '@/lib/services/queries'
import { workspaceDate } from '@/lib/workspace/date'
import { VisitForm } from '../visit-form'

export default async function NewVisitPage() {
  const [clients, catalog] = await Promise.all([listClients(), listServices()])

  return (
    <main className="space-y-(--work-gap) pb-6">
      <header className="grid justify-items-start gap-4">
        <Link className="work-button" href="/">
          <span aria-hidden="true">←</span> Назад
        </Link>
        <h1 className="work-heading">Новое посещение</h1>
      </header>
      {catalog === null ? (
        <p role="status" className="text-sm text-muted">
          Каталог пока недоступен. Попробуй обновить страницу.
        </p>
      ) : catalog.length ? (
        <VisitForm
          id={crypto.randomUUID()}
          initialDate={workspaceDate().numeric}
          clients={clients}
          catalog={catalog}
        />
      ) : (
        <div className="grid justify-items-start gap-3">
          <p className="text-sm text-muted">
            Чтобы записать визит, добавь первую услугу в каталог.
          </p>
          <Link className="work-button" href="/services">
            Услуги и цены
          </Link>
        </div>
      )}
    </main>
  )
}
