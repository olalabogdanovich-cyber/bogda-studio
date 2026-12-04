import Link from 'next/link'
import { requireSession } from '@/lib/auth/require-session'
import { ClientForm } from './client-form'

export default async function NewClientPage() {
  await requireSession()

  return (
    <main className="flex-1 space-y-(--work-gap)">
      <header className="grid justify-items-start gap-4">
        <Link className="work-button" href="/clients">
          <span aria-hidden="true">←</span> Назад
        </Link>
        <h1 className="work-heading">Новая клиентка</h1>
      </header>
      <ClientForm />
    </main>
  )
}
