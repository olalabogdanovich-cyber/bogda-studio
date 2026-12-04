'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/form'
import { PersonIcon, SearchIcon } from '@/components/ui/icons'
import { Card, EmptyState, Footnote } from '@/components/ui/layout'
import { Avatar, Row } from '@/components/ui/row'
import { matchingClients, type ClientOption } from '@/lib/clients/fields'

export function ClientList({ clients }: { clients: ClientOption[] }) {
  const [query, setQuery] = useState('')
  const matches = matchingClients(clients, query)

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
            {matches.map(({ id, name }) => (
              <Row
                key={id}
                href={`/clients/${id}`}
                leading={<Avatar name={name} />}
                title={name}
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
