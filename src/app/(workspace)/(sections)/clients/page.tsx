import Link from 'next/link'
import { listClients } from '@/lib/clients/queries'
import { ClientList } from './client-list'

export default async function ClientsPage() {
  const clients = await listClients()

  return (
    <main className="flex-1 space-y-(--work-gap)">
      <h1 className="work-heading">Клиентки</h1>
      <Link className="work-button work-button-primary w-full" href="/clients/new">
        <span className="flex-1 text-left">Добавить клиентку</span>
        <span aria-hidden="true">+</span>
      </Link>
      <ClientList clients={clients} />
    </main>
  )
}
