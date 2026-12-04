import Link from 'next/link'
import { requireSession } from '@/lib/auth/require-session'
import { isServiceCategory } from '@/lib/services/catalog'
import { ServiceForm } from './service-form'

export default async function NewServicePage({ searchParams }: PageProps<'/services/new'>) {
  await requireSession()
  const { category: requestedCategory } = await searchParams
  const category = isServiceCategory(requestedCategory) ? requestedCategory : undefined

  return (
    <main className="flex-1 space-y-(--work-gap)">
      <header className="grid justify-items-start gap-4">
        <Link
          className="work-button"
          href={category ? `/services?category=${category}` : '/services'}
        >
          <span aria-hidden="true">←</span> Назад
        </Link>
        <h1 className="work-heading">Добавить услугу</h1>
      </header>
      <ServiceForm initialCategory={category} />
    </main>
  )
}
