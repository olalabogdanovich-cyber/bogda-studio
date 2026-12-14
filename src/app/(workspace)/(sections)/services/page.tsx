import { Button, IconButton } from '@/components/ui/button'
import { AlertIcon, PlusIcon, TagIcon } from '@/components/ui/icons'
import { EmptyState, LargeTitle, Screen, Section } from '@/components/ui/layout'
import { Row } from '@/components/ui/row'
import { SectionLink } from '@/components/ui/stat'
import {
  formatServicePrice,
  serviceCategories,
  type ServiceCategory,
} from '@/lib/services/catalog'
import { listServices } from '@/lib/services/queries'

export default async function ServicesPage() {
  const rows = await listServices()

  return (
    <Screen>
      <LargeTitle
        title="Услуги и цены"
        action={
          <IconButton variant="glass" label="Добавить услугу" href="/services/new">
            <PlusIcon />
          </IconButton>
        }
      />

      {rows === null ? (
        <EmptyState
          icon={<AlertIcon />}
          title="Каталог пока недоступен"
          text="Попробуйте обновить страницу."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<TagIcon />}
          title="В каталоге пока нет услуг"
          text="Услуги и цены нужны, чтобы записывать посещения."
          action={
            <Button href="/services/new" variant="secondary">
              Добавить услугу
            </Button>
          }
        />
      ) : (
        (Object.entries(serviceCategories) as [ServiceCategory, string][]).map(
          ([category, label]) => {
            const services = rows.filter((row) => row.category === category)
            return (
              <Section
                key={category}
                id={category}
                title={label}
                aside={
                  <SectionLink href={`/services/new?category=${category}`}>
                    Добавить
                  </SectionLink>
                }
              >
                {services.length ? (
                  services.map(({ id, name, priceInGrosze }) => (
                    <Row
                      key={id}
                      href={`/services/${id}`}
                      title={name}
                      value={formatServicePrice(priceInGrosze)}
                    />
                  ))
                ) : (
                  <Row title={<span className="text-muted">Пока нет услуг</span>} compact />
                )}
              </Section>
            )
          },
        )
      )}
    </Screen>
  )
}
