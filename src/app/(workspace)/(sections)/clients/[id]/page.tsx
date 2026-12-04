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
import { Stat } from '@/components/ui/stat'
import { ConfirmAction } from '@/components/ui/confirm-action'
import { VisitRow } from '@/components/visit-row'
import { deleteClient } from '@/lib/clients/actions'
import { getClient } from '@/lib/clients/queries'
import { formatServicePrice } from '@/lib/services/catalog'
import { listVisits } from '@/lib/visits/queries'
import { workspaceDate } from '@/lib/workspace/date'
import { plural, visitWords } from '@/lib/workspace/plural'

export default async function ClientPage({ params }: PageProps<'/clients/[id]'>) {
  const { id } = await params
  const client = await getClient(id)
  if (!client) notFound()
  const visits = await listVisits({ clientId: client.id })
  const today = workspaceDate().iso
  const servicesTotal = visits.reduce((sum, visit) => sum + visit.totalInGrosze, 0)
  const tipsTotal = visits.reduce((sum, visit) => sum + visit.tipsInGrosze, 0)

  return (
    <Screen>
      <NavBar
        back={{ href: '/clients', label: 'Клиентки' }}
        action={
          <Button variant="plain" href={`/clients/${client.id}/edit`}>
            Изменить
          </Button>
        }
      />
      <LargeTitle
        eyebrow={client.isOwn ? 'Моя клиентка' : 'Клиентка салона'}
        title={client.name}
      />

      {visits.length > 0 && (
        <Stat
          label="Стоимость услуг за всё время"
          value={formatServicePrice(servicesTotal)}
          note={plural(visits.length, visitWords)}
        >
          <Row compact title="Чаевые" value={formatServicePrice(tipsTotal)} />
        </Stat>
      )}

      {client.note && (
        <Section title="Заметка">
          <CardText>{client.note}</CardText>
        </Section>
      )}

      {visits.length > 0 ? (
        <Section title="Посещения">
          {visits.map((visit) => (
            <VisitRow key={visit.id} visit={visit} by="date" today={today} />
          ))}
        </Section>
      ) : (
        <EmptyState
          icon={<ClockIcon />}
          title="Посещений пока нет"
          text="Посещения этой клиентки появятся здесь."
          action={
            <Button href="/visits/new" variant="secondary">
              Новое посещение
            </Button>
          }
        />
      )}

      <ConfirmAction
        label="Удалить карточку"
        title="Удалить карточку?"
        message={
          visits.length
            ? `Карточка «${client.name}» исчезнет из списка клиенток. ${plural(visits.length, visitWords)} останутся в истории как «Разовый визит», суммы и начисления не изменятся.`
            : `Карточка «${client.name}» исчезнет из списка клиенток.`
        }
        confirmLabel="Удалить"
        action={deleteClient.bind(null, client.id)}
        redirectTo="/clients"
      />
    </Screen>
  )
}
