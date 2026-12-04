import type { MouseEventHandler } from 'react'
import { Avatar, Row } from '@/components/ui/row'
import type { ClientOption } from '@/lib/clients/fields'
import { rowDayLabel } from '@/lib/workspace/date'

export function lastVisitLabel(lastVisit: string | null | undefined, today: string) {
  return lastVisit
    ? `Последний визит ${rowDayLabel(lastVisit, today).toLocaleLowerCase('ru')}`
    : 'Посещений пока нет'
}

/**
 * Строка клиента: аватар, имя, последнее посещение. Ссылка на карточку (href)
 * или выбор на месте (onClick), например в форме посещения.
 */
export function ClientRow({
  client,
  today,
  href,
  onClick,
}: {
  client: ClientOption
  today: string
  href?: string
  onClick?: MouseEventHandler<HTMLButtonElement>
}) {
  return (
    <Row
      href={href}
      onClick={onClick}
      leading={<Avatar name={client.name} own={client.isOwn} />}
      title={client.name}
      subtitle={
        client.isOwn
          ? `Моя · ${lastVisitLabel(client.lastVisit, today).toLocaleLowerCase('ru')}`
          : lastVisitLabel(client.lastVisit, today)
      }
    />
  )
}
