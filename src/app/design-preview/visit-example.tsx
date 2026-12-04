'use client'

import { useRef, useState } from 'react'
import { VisitClient } from './visit-client'
import { VisitDate } from '@/components/visit-date'

const services = [
  { name: 'Маникюр', price: 12000 },
  { name: 'Педикюр', price: 15000 },
  { name: 'Ремонт ногтя', price: 1500 },
] as const

const priceFormat = new Intl.NumberFormat('ru-PL', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const initialItems = [
  { id: 1, service: 0, quantity: '1' },
  { id: 2, service: 2, quantity: '3' },
]

const maxQuantity = 999

export function VisitExample() {
  const [items, setItems] = useState(initialItems)
  const nextItemId = useRef(3)
  const [priceOverride, setPriceOverride] = useState<string>()
  const total = items.reduce(
    (sum, { service, quantity }) =>
      sum + services[service].price * Math.max(1, Number(quantity)),
    0,
  )

  function updateItem(
    id: number,
    patch: Partial<Pick<(typeof initialItems)[number], 'service' | 'quantity'>>,
  ) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    )
    setPriceOverride(undefined)
  }

  return (
    <div className="space-y-(--work-gap)">
      <div className="grid gap-3">
        <VisitDate initialDate="04.12.2026" />
        <VisitClient />
      </div>

      <fieldset className="min-w-0">
        <legend className="text-lg font-semibold">Услуги</legend>
        {items.map(({ id, service, quantity }, index) => (
          <div
            className="work-row grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2"
            key={id}
          >
            <div className="grid min-w-0 gap-1.5 text-sm">
              <label htmlFor={`preview-service-${index}`}>Услуга {index + 1}</label>
              <select
                aria-describedby={`preview-price-${index}`}
                className="work-input"
                id={`preview-service-${index}`}
                onChange={(event) => updateItem(id, { service: Number(event.target.value) })}
                value={service}
              >
                {services.map(({ name }, serviceIndex) => (
                  <option value={serviceIndex} key={name}>
                    {name}
                  </option>
                ))}
              </select>
              <span className="text-xs text-muted tabular-nums" id={`preview-price-${index}`}>
                {priceFormat.format(services[service].price / 100)} zł за ед.
              </span>
            </div>
            <div className="grid gap-1.5 text-sm">
              <label htmlFor={`preview-quantity-${index}`}>
                Количество <span className="sr-only">для услуги {index + 1}</span>
              </label>
              <div className="flex items-center gap-0.5 h-11">
                <button
                  aria-label={`Уменьшить количество для услуги ${index + 1}`}
                  className="preview-step-button"
                  disabled={Number(quantity) <= 1}
                  onClick={() => updateItem(id, { quantity: String(Number(quantity) - 1) })}
                  type="button"
                >
                  −
                </button>
                <input
                  className="work-input preview-quantity text-center tabular-nums"
                  id={`preview-quantity-${index}`}
                  inputMode="numeric"
                  maxLength={3}
                  onBlur={() => {
                    const normalized = String(Math.max(1, Number(quantity)))
                    if (normalized !== quantity) updateItem(id, { quantity: normalized })
                  }}
                  onChange={(event) =>
                    updateItem(id, { quantity: event.target.value.replace(/[^0-9]/g, '') })
                  }
                  value={quantity}
                />
                <button
                  aria-label={`Увеличить количество для услуги ${index + 1}`}
                  className="preview-step-button"
                  disabled={Number(quantity) >= maxQuantity}
                  onClick={() =>
                    updateItem(id, { quantity: String(Math.max(1, Number(quantity)) + 1) })
                  }
                  type="button"
                >
                  +
                </button>
              </div>
              <button
                aria-label={`Удалить услугу ${index + 1}: ${services[service].name}`}
                className="min-h-7 justify-self-end text-xs text-muted underline underline-offset-2 hover:text-foreground"
                onClick={() => {
                  setItems((current) => current.filter((item) => item.id !== id))
                  setPriceOverride(undefined)
                }}
                type="button"
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
        <button
          className="work-button mt-3"
          type="button"
          onClick={() => {
            const id = nextItemId.current++
            setItems((current) => [...current, { id, service: 0, quantity: '1' }])
            setPriceOverride(undefined)
          }}
        >
          <span aria-hidden="true">+</span> Добавить услугу
        </button>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1.5 text-sm">
          Стоимость услуг, zł
          <input
            className="work-input tabular-nums"
            inputMode="decimal"
            onChange={(event) => setPriceOverride(event.target.value)}
            value={priceOverride ?? priceFormat.format(total / 100)}
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          Чаевые, zł
          <input className="work-input tabular-nums" defaultValue="20,00" inputMode="decimal" />
        </label>
      </div>

      <div className="grid gap-2">
        <button
          aria-describedby="preview-save"
          className="work-button work-button-primary w-full"
          disabled
          type="button"
        >
          Сохранить посещение
        </button>
        <p className="text-center text-sm text-muted" id="preview-save">
          Пробные изменения не сохраняются
        </p>
      </div>
    </div>
  )
}
