import Link from 'next/link'
import {
  formatServicePrice,
  isServiceCategory,
  serviceCategories,
} from '@/lib/services/catalog'
import { listServices } from '@/lib/services/queries'

const categoryLinks = [
  { href: '/services', label: 'Все услуги' },
  ...Object.entries(serviceCategories).map(([category, label]) => ({
    href: `/services?category=${category}`,
    label,
  })),
]

export default async function ServicesPage({ searchParams }: PageProps<'/services'>) {
  const { category: requestedCategory } = await searchParams
  const category = isServiceCategory(requestedCategory) ? requestedCategory : undefined
  const rows = await listServices(category)
  const currentHref = category ? `/services?category=${category}` : '/services'

  return (
    <main className="flex-1 space-y-(--work-gap)">
      <h1 className="work-heading">Услуги и цены</h1>
      {rows !== null ? (
        <>
          <Link
            className="work-button work-button-primary w-full"
            href={category ? `/services/new?category=${category}` : '/services/new'}
          >
            <span className="flex-1 text-left">Добавить услугу</span>
            <span aria-hidden="true">+</span>
          </Link>

          <nav aria-label="Категории услуг" className="flex flex-wrap gap-2">
            {categoryLinks.map(({ href, label }) => (
              <Link
                aria-current={currentHref === href ? 'page' : undefined}
                className="work-button"
                href={href}
                key={href}
              >
                {label}
              </Link>
            ))}
          </nav>

          {rows.length ? (
            <ul aria-label="Список услуг">
              {rows.map(({ id, name, category: serviceCategory, priceInGrosze }) => (
                <li className="work-row flex items-start justify-between gap-3" key={id}>
                  <div className="min-w-0">
                    <p className="wrap-break-word font-medium">{name}</p>
                    {category === undefined && (
                      <p className="mt-1 text-xs text-muted">
                        {serviceCategories[serviceCategory]}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-right text-sm tabular-nums">
                    {formatServicePrice(priceInGrosze)}
                    <span className="block text-xs text-muted">за единицу</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="work-row text-sm text-muted">
              {category ? 'В этой категории пока нет услуг.' : 'В каталоге пока нет услуг.'}
            </p>
          )}
        </>
      ) : (
        <p role="status" className="work-row text-sm text-muted">
          Каталог пока недоступен. Попробуй обновить страницу.
        </p>
      )}
    </main>
  )
}
