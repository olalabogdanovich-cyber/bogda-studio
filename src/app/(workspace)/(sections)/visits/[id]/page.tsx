import { notFound } from 'next/navigation'
import { Fragment } from 'react'
import { Button } from '@/components/ui/button'
import { GroupText, LargeTitle, NavBar, Screen, Section } from '@/components/ui/layout'
import { Avatar, Row } from '@/components/ui/row'
import { Stat } from '@/components/ui/stat'
import { visitAccrual } from '@/lib/payouts/percent'
import { formatServicePrice } from '@/lib/services/catalog'
import { coatingDefectSummary, coatingTitle } from '@/lib/visits/coating'
import { materialCategoryEntries, materialHref } from '@/lib/visits/materials'
import { getVisit } from '@/lib/visits/queries'
import { techniqueCategoryLabel } from '@/lib/visits/technique'
import { dayMonthLabel, weekdayLabel, workspaceDate } from '@/lib/workspace/date'
import { shortTime } from '@/lib/workspace/time'
import { DeleteVisitForm } from './delete-visit-form'

export default async function VisitPage({ params }: PageProps<'/visits/[id]'>) {
  const { id } = await params
  const visit = await getVisit(id)
  if (!visit) notFound()

  const coatingDefects = coatingDefectSummary(visit.coatingDefects)
  const today = workspaceDate().iso
  const date = dayMonthLabel(visit.date, today)
  const itemsTotal = visit.items.reduce(
    (sum, item) => sum + item.unitPriceInGrosze * item.quantity,
    0,
  )

  return (
    <Screen>
      <NavBar
        back={{ href: `/visits?month=${visit.date.slice(0, 7)}`, label: 'История' }}
        action={
          <Button variant="plain" href={`/visits/${visit.id}/edit`}>
            Изменить
          </Button>
        }
      />

      <LargeTitle
        eyebrow="Посещение"
        title={date}
        subtitle={`${weekdayLabel(visit.date)}, ${shortTime(visit.time)}`}
      />

      <Stat
        label="Стоимость услуг"
        value={formatServicePrice(visit.totalInGrosze)}
        note={
          itemsTotal !== visit.totalInGrosze
            ? `Итог изменён вручную, по услугам ${formatServicePrice(itemsTotal)}`
            : undefined
        }
      >
        <Row
          compact
          title={`Моя часть · ${visit.payoutPercent}%`}
          value={formatServicePrice(visitAccrual(visit.totalInGrosze, visit.payoutPercent))}
        />
        <Row compact title="Чаевые" value={formatServicePrice(visit.tipsInGrosze)} />
        <Row
          compact
          emphasis
          title="Вместе с чаевыми"
          value={formatServicePrice(visit.totalInGrosze + visit.tipsInGrosze)}
        />
      </Stat>

      <Section title="Услуги">
        {visit.items.map(({ position, name, unitPriceInGrosze, quantity }) => (
          <Row
            key={position}
            title={name}
            subtitle={`${formatServicePrice(unitPriceInGrosze)} × ${quantity}`}
            value={formatServicePrice(unitPriceInGrosze * quantity)}
          />
        ))}
        {visit.techniques.map(({ category, name, note }) => (
          <Fragment key={category}>
            <Row
              title={`${techniqueCategoryLabel(category)} · ${name ?? 'не указано'}`}
              subtitle="Как делали"
            />
            {note && (
              <div className="ds-divider">
                <GroupText>{note}</GroupText>
              </div>
            )}
          </Fragment>
        ))}
      </Section>

      {visit.materials.length > 0 && (
        <Section title="Материалы">
          {materialCategoryEntries.map(([category, label]) => {
            const entries = visit.materials.filter((material) => material.category === category)
            return entries.length > 0 ? (
              <Fragment key={category}>
                <Row title={label} compact />
                {entries.map(({ name, materialKey, originalPosition }) => (
                  <Row
                    key={originalPosition}
                    title={<span className="block ds-prose">{name}</span>}
                    href={materialKey ? materialHref(materialKey, visit.id) : undefined}
                  />
                ))}
              </Fragment>
            ) : null
          })}
        </Section>
      )}

      <Section title="Клиент">
        {visit.clientId && visit.clientName ? (
          <Row
            href={`/clients/${visit.clientId}`}
            leading={<Avatar name={visit.clientName} own={visit.clientIsOwn} />}
            title={visit.clientName}
            subtitle={visit.clientIsOwn ? 'Мой клиент' : 'Клиент салона'}
          />
        ) : (
          <Row
            leading={<Avatar name={null} />}
            title="Разовый визит"
            subtitle="Без карточки клиента"
          />
        )}
      </Section>

      {(coatingDefects || visit.coatingNote) && (
        <Section title={coatingTitle}>
          {coatingDefects && <Row title={coatingDefects} />}
          {visit.coatingNote && (
            <div className={coatingDefects ? 'ds-divider' : undefined}>
              <GroupText>{visit.coatingNote}</GroupText>
            </div>
          )}
        </Section>
      )}

      <DeleteVisitForm
        key={`${visit.id}-${visit.revision}`}
        id={visit.id}
        revision={visit.revision}
        month={visit.date.slice(0, 7)}
        description={`${date}, ${shortTime(visit.time)} — ${visit.clientName ?? 'разовый визит'}`}
      />
    </Screen>
  )
}
