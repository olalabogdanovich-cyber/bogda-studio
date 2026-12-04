import { CalendarIcon } from '@/components/ui/icons'
import { Avatar, Row, RowIcon } from '@/components/ui/row'
import { formatServicePrice } from '@/lib/services/catalog'
import type { VisitSummary } from '@/lib/visits/queries'
import { rowDayLabel, shortDayLabel } from '@/lib/workspace/date'

/** Не больше двух строк: одна или две услуги — как есть, больше — первая и «и ещё N». */
export function serviceLines({ services, serviceCount }: VisitSummary) {
  if (!serviceCount) return ['Без услуг']
  if (serviceCount <= 2) return services
  return [services[0], `и ещё ${serviceCount - 1}`]
}

/**
 * Строка посещения. by="client" — кто пришёл (история, главная),
 * by="date" — когда (карточка клиента). Имя и сумма, под ними до двух строк услуг,
 * снизу мелко — время, showDate добавляет к нему день.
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
      stacked
      subtitleLines={serviceLines(visit)}
      value={formatServicePrice(visit.totalInGrosze)}
      valueNote={showDate ? `${shortDayLabel(visit.date, today)} · ${visit.time}` : visit.time}
    />
  )
}
