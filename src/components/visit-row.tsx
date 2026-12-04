import { CalendarIcon } from '@/components/ui/icons'
import { Avatar, Row, RowIcon } from '@/components/ui/row'
import { formatServicePrice } from '@/lib/services/catalog'
import type { VisitSummary } from '@/lib/visits/queries'
import { rowDayLabel, shortDayLabel } from '@/lib/workspace/date'

export function servicesLabel({ firstService, serviceCount }: VisitSummary) {
  if (!firstService) return 'Без услуг'
  return serviceCount > 1 ? `${firstService} и ещё ${serviceCount - 1}` : firstService
}

/**
 * Строка посещения. by="client" — кто пришёл (история, главная),
 * by="date" — когда (карточка клиентки). Под суммой — время, showDate добавляет к нему дату.
 */
export function VisitRow({
  visit,
  by = 'client',
  showDate,
  today,
}: {
  visit: VisitSummary
  by?: 'client' | 'date'
  showDate?: boolean
  today: string
}) {
  return (
    <Row
      href={`/visits/${visit.id}`}
      leading={
        by === 'client' ? (
          <Avatar name={visit.clientName} own={visit.clientIsOwn ?? false} />
        ) : (
          <RowIcon>
            <CalendarIcon />
          </RowIcon>
        )
      }
      title={
        by === 'client' ? (visit.clientName ?? 'Разовый визит') : rowDayLabel(visit.date, today)
      }
      subtitle={servicesLabel(visit)}
      value={formatServicePrice(visit.totalInGrosze)}
      valueNote={showDate ? `${shortDayLabel(visit.date, today)} · ${visit.time}` : visit.time}
    />
  )
}
