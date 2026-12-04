import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { LargeTitle, NavBar, Screen, Section } from '@/components/ui/layout'
import { Avatar, Row } from '@/components/ui/row'
import { Stat } from '@/components/ui/stat'
import { visitAccrual } from '@/lib/payouts/percent'
import { formatServicePrice } from '@/lib/services/catalog'
import { getVisit } from '@/lib/visits/queries'
import { dayMonthLabel, weekdayLabel, workspaceDate } from '@/lib/workspace/date'
import { DeleteVisitForm } from './delete-visit-form'

export default async function VisitPage({ params }: PageProps<'/visits/[id]'>) {
  const { id } = await params
  const visit = await getVisit(id)
  if (!visit) notFound()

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

      <LargeTitle eyebrow="Посещение" title={date} subtitle={weekdayLabel(visit.date)} />

      <Stat
        label="Стоимость услуг"
        value={formatServicePrice(visit.totalInGrosze)}
        note={
          itemsTotal !== visit.totalInGrosze
            ? `Итог изменён вручную, по услугам ${formatServicePrice(itemsTotal)}`
            : undefined
        }
      >
        <Row compact title="Чаевые" value={formatServicePrice(visit.tipsInGrosze)} />
        <Row
          compact
          emphasis
          title="Вместе с чаевыми"
          value={formatServicePrice(visit.totalInGrosze + visit.tipsInGrosze)}
        />
      </Stat>

      <Section title="Начисление мастеру">
        <Row compact title="Процент мастера" value={`${visit.payoutPercent}%`} />
        <Row
          compact
          emphasis
          title="Начисление"
          value={formatServicePrice(visitAccrual(visit.totalInGrosze, visit.payoutPercent))}
        />
      </Section>

      <Section title="Услуги">
        {visit.items.map(({ position, name, unitPriceInGrosze, quantity }) => (
          <Row
            key={position}
            title={name}
            subtitle={`${formatServicePrice(unitPriceInGrosze)} × ${quantity}`}
            value={formatServicePrice(unitPriceInGrosze * quantity)}
          />
        ))}
      </Section>

      <Section title="Клиентка">
        {visit.clientId && visit.clientName ? (
          <Row
            href={`/clients/${visit.clientId}`}
            leading={<Avatar name={visit.clientName} own={visit.clientIsOwn} />}
            title={visit.clientName}
            subtitle={visit.clientIsOwn ? 'Моя клиентка' : 'Клиентка салона'}
          />
        ) : (
          <Row
            leading={<Avatar name={null} />}
            title="Разовый визит"
            subtitle="Без карточки клиентки"
          />
        )}
      </Section>

      <DeleteVisitForm
        key={`${visit.id}-${visit.revision}`}
        id={visit.id}
        revision={visit.revision}
        month={visit.date.slice(0, 7)}
        description={`${date} — ${visit.clientName ?? 'разовый визит'}`}
      />
    </Screen>
  )
}
