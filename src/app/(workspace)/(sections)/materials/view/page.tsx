import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ClockIcon } from '@/components/ui/icons'
import {
  CardText,
  EmptyState,
  LargeTitle,
  NavBar,
  Screen,
  Section,
} from '@/components/ui/layout'
import { Row } from '@/components/ui/row'
import { getMaterial, listMaterialVisits, materialOriginVisit } from '@/lib/materials/queries'
import { materialCategoryEntries, materialHref } from '@/lib/visits/materials'
import { displayVisitDate } from '@/lib/workspace/date'
import { shortTime } from '@/lib/workspace/time'

export default async function MaterialPage({ searchParams }: PageProps<'/materials/view'>) {
  const { key, fromVisit, page: rawPage } = await searchParams
  const material = await getMaterial(key, true)
  if (!material) notFound()

  const requestedPage =
    typeof rawPage === 'string' && /^\d+$/.test(rawPage) ? Number(rawPage) : 1
  const page = Number.isSafeInteger(requestedPage * 10) && requestedPage > 0 ? requestedPage : 1
  const [origin, history] = await Promise.all([
    materialOriginVisit(material.key, fromVisit),
    listMaterialVisits(material.key, page),
  ])
  const back = origin
    ? { href: `/visits/${origin}`, label: 'Посещение' }
    : { href: '/materials', label: 'Материалы' }
  const query = new URLSearchParams({ key: material.key })
  if (origin) query.set('fromVisit', origin)
  const editHref = `/materials/edit?${query}`
  const href = materialHref(material.key, origin)

  return (
    <Screen>
      <NavBar
        back={back}
        action={
          !material.archivedAt && (
            <Button href={editHref} variant="plain">
              Изменить
            </Button>
          )
        }
      />
      <LargeTitle title={material.name} />
      {material.note ? (
        <Section title="Комментарий">
          <CardText>{material.note}</CardText>
        </Section>
      ) : !material.archivedAt ? (
        <Section>
          <Row title="Добавить комментарий" href={`${editHref}#material-note`} />
        </Section>
      ) : null}
      {history.entries.length > 0 ? (
        <Section title="История использования">
          {history.entries.map(({ id, date, time, clientName, categories }) => (
            <Row
              key={id}
              href={`/visits/${id}`}
              stacked
              title={clientName ?? 'Разовый визит'}
              subtitleLines={[
                `${displayVisitDate(date)} · ${shortTime(time)}`,
                materialCategoryEntries
                  .filter(([category]) => categories.includes(category))
                  .map(([, label]) => label)
                  .join(' · '),
              ]}
            />
          ))}
        </Section>
      ) : (
        <EmptyState
          icon={<ClockIcon />}
          title={page === 1 ? 'Материал пока не использовался' : 'Здесь нет посещений'}
        />
      )}
      {(page > 1 || history.hasMore) && (
        <div className="flex flex-wrap gap-2">
          {page > 1 && (
            <Button href={`${href}&page=${page - 1}`} variant="secondary">
              Новее
            </Button>
          )}
          {history.hasMore && (
            <Button href={`${href}&page=${page + 1}`} variant="secondary">
              Раньше
            </Button>
          )}
        </div>
      )}
    </Screen>
  )
}
