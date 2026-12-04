'use client'

import { useState } from 'react'
import { ClientRow } from '@/components/client-row'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/form'
import { PersonIcon, SearchIcon } from '@/components/ui/icons'
import { Card, EmptyState, Footnote } from '@/components/ui/layout'
import { matchingClients, type ClientOption } from '@/lib/clients/fields'

export function ClientList({ clients, today }: { clients: ClientOption[]; today: string }) {
  const [query, setQuery] = useState('')
  const matches = matchingClients(byLastVisit(clients), query)

  if (clients.length === 0) {
    return (
      <EmptyState
        icon={<PersonIcon />}
        title="Пока нет карточек"
        text="Добавьте клиентку здесь или прямо из формы посещения."
        action={
          <Button href="/clients/new" variant="secondary">
            Добавить клиентку
          </Button>
        }
      />
    )
  }

  return (
    <>
      <Card>
        <TextField
          id="clients-search"
          type="search"
          icon={<SearchIcon />}
          placeholder="Найти по имени"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </Card>
      {matches.length > 0 ? (
        <section className="ds-section" aria-label="Список клиенток">
          <Card>
            {matches.map((client) => (
              <ClientRow
                key={client.id}
                client={client}
                today={today}
                href={`/clients/${client.id}`}
              />
            ))}
          </Card>
          <Footnote center>
            {query.trim() ? `Найдено: ${matches.length}` : `Всего: ${clients.length}`}
          </Footnote>
        </section>
      ) : (
        <EmptyState
          icon={<SearchIcon />}
          title="Никого не нашли"
          text={`Клиенток с именем «${query.trim()}» нет.`}
        />
      )}
    </>
  )
}

/** Сверху те, кто был недавно; кто ещё не приходил — в конце по алфавиту. */
function byLastVisit(clients: ClientOption[]) {
  return [...clients].sort(
    (a, b) =>
      (b.lastVisit ?? '').localeCompare(a.lastVisit ?? '') ||
      a.name.localeCompare(b.name, 'ru'),
  )
}
