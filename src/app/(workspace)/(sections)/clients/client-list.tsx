'use client'

import Link from 'next/link'
import { useState } from 'react'
import { matchingClients, type ClientOption } from '@/lib/clients/fields'

export function ClientList({ clients }: { clients: ClientOption[] }) {
  const [query, setQuery] = useState('')
  const matches = matchingClients(clients, query)

  return (
    <>
      <label className="grid gap-1.5 text-sm">
        Поиск по имени
        <input
          className="work-input"
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          value={query}
        />
      </label>
      {matches.length > 0 ? (
        <ul aria-label="Список клиенток">
          {matches.map(({ id, name }) => (
            <li className="work-row" key={id}>
              <Link
                className="flex items-center justify-between gap-3 hover:underline"
                href={`/clients/${id}`}
              >
                <span className="min-w-0 wrap-break-word font-medium">{name}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="work-row text-sm text-muted">
          {query.trim()
            ? 'Клиентки с таким именем не найдены.'
            : 'Здесь появятся карточки клиенток.'}
        </p>
      )}
    </>
  )
}
