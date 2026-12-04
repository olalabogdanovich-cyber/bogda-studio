'use client'

import { useId, useState } from 'react'
import { matchingClients, type ClientOption } from '@/lib/clients/fields'

export function ClientPicker({
  clients,
  initial,
  onChange,
  error,
}: {
  clients: ClientOption[]
  initial?: ClientOption
  onChange?: (client: ClientOption | null) => void
  error?: string
}) {
  const inputId = useId()
  const listId = `${inputId}-options`
  const [value, setValue] = useState(initial?.name ?? '')
  const [selected, setSelected] = useState<ClientOption | null>(initial ?? null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const matches = matchingClients(clients, selected?.name === value ? '' : value)

  function close() {
    setOpen(false)
    setActive(-1)
  }

  function choose(client: ClientOption) {
    setValue(client.name)
    setSelected(client)
    onChange?.(client)
    close()
  }

  return (
    <div className="grid gap-1.5 text-sm">
      <label htmlFor={inputId}>Клиентка</label>
      <input
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        aria-autocomplete="list"
        aria-controls={open ? listId : undefined}
        aria-expanded={open}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        autoComplete="off"
        className="work-input"
        id={inputId}
        onBlur={close}
        onChange={(event) => {
          setValue(event.target.value)
          setSelected(null)
          onChange?.(null)
          setActive(-1)
          setOpen(true)
        }}
        onClick={() => setOpen(true)}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            event.preventDefault()
            close()
          }
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
            if (matches.length > 0) {
              setActive((current) =>
                event.key === 'ArrowDown'
                  ? Math.min(current + 1, matches.length - 1)
                  : current < 0
                    ? matches.length - 1
                    : Math.max(current - 1, 0),
              )
            }
          }
          if (event.key === 'Enter' && open && active >= 0) {
            event.preventDefault()
            choose(matches[active])
          }
        }}
        placeholder="Начни вводить имя"
        role="combobox"
        value={value}
      />
      {error && (
        <p id={`${inputId}-error`} role="alert">
          {error}
        </p>
      )}
      {open && (
        <div className="preview-suggestions">
          <div aria-label="Подходящие клиентки" id={listId} role="listbox">
            {matches.map((client, index) => (
              <div
                aria-selected={index === active}
                className="preview-client-option"
                id={`${listId}-${index}`}
                key={client.id}
                onClick={() => choose(client)}
                onPointerDown={(event) => event.preventDefault()}
                role="option"
              >
                {client.name}
              </div>
            ))}
          </div>
          {matches.length === 0 && (
            <p className="p-3 text-muted" role="status">
              Никого не нашли
            </p>
          )}
        </div>
      )}
    </div>
  )
}
