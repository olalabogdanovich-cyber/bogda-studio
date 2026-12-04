'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { ClientPicker } from '@/components/client-picker'
import { SubmitButton } from '@/components/submit-button'
import { VisitDate } from '@/components/visit-date'
import { maxClientNameLength, type ClientOption } from '@/lib/clients/fields'
import {
  formatServicePrice,
  serviceCategories,
  type ServiceCategory,
} from '@/lib/services/catalog'
import { createVisit, type VisitErrors } from '@/lib/visits/actions'

type CatalogService = {
  id: string
  name: string
  category: ServiceCategory
  priceInGrosze: number
}
type VisitItem = { key: number; serviceId: string; quantity: string }
type ClientMode = 'existing' | 'new' | 'one-off'

const decimalFormat = new Intl.NumberFormat('ru-RU', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function VisitForm({
  id,
  initialDate,
  clients,
  catalog,
}: {
  id: string
  initialDate: string
  clients: ClientOption[]
  catalog: CatalogService[]
}) {
  const router = useRouter()
  const [clientMode, setClientMode] = useState<ClientMode>('existing')
  const [client, setClient] = useState<ClientOption | null>(null)
  const [clientName, setClientName] = useState('')
  const [items, setItems] = useState<VisitItem[]>([{ key: 0, serviceId: '', quantity: '1' }])
  const nextRow = useRef(1)
  const [override, setOverride] = useState<string>()
  const [tips, setTips] = useState('')
  const [errors, setErrors] = useState<VisitErrors>({})
  const [saved, setSaved] = useState(false)
  const byId = new Map(catalog.map((service) => [service.id, service]))
  const subtotal = items.reduce(
    (total, { serviceId, quantity }) =>
      total + (byId.get(serviceId)?.priceInGrosze ?? 0) * Math.max(1, Number(quantity)),
    0,
  )

  function updateItem(key: number, patch: Partial<Pick<VisitItem, 'serviceId' | 'quantity'>>) {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    )
  }

  return (
    <ActivityForm
      className="space-y-(--work-gap)"
      noValidate
      action={async (data) => {
        if (saved) return false
        try {
          const result = await createVisit(data)
          if (result.errors) {
            setErrors(result.errors)
            return false
          }
          setSaved(true)
          router.replace(`/visits/${result.id}`)
        } catch {
          setErrors({
            form: 'Не удалось сохранить визит. Данные в форме можно отправить ещё раз.',
          })
          return false
        }
      }}
    >
      <input type="hidden" name="visitId" value={id} />
      <input type="hidden" name="clientId" value={client?.id ?? ''} />
      <input type="hidden" name="override" value={override ?? ''} />
      <VisitDate initialDate={initialDate} error={errors.date} />

      <fieldset className="min-w-0 space-y-3">
        <legend className="text-sm font-medium">Кого записываем</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {(
            [
              ['existing', 'Из списка'],
              ['new', 'Новая клиентка'],
              ['one-off', 'Разовый визит'],
            ] as const
          ).map(([mode, label]) => (
            <label className="flex min-h-9 items-center gap-2" key={mode}>
              <input
                checked={clientMode === mode}
                className="accent-accent"
                name="clientMode"
                onChange={() => {
                  setClientMode(mode)
                  setErrors((previous) => ({
                    ...previous,
                    client: undefined,
                    clientName: undefined,
                  }))
                }}
                type="radio"
                value={mode}
              />
              {label}
            </label>
          ))}
        </div>
        {clientMode === 'existing' && (
          <ClientPicker
            clients={clients}
            initial={client ?? undefined}
            onChange={setClient}
            error={errors.client}
          />
        )}
        {clientMode === 'new' && (
          <div className="grid gap-1.5 text-sm">
            <label htmlFor="visit-client-name">Имя или псевдоним</label>
            <input
              aria-invalid={Boolean(errors.clientName)}
              aria-describedby={errors.clientName ? 'visit-client-error' : undefined}
              className="work-input"
              id="visit-client-name"
              maxLength={maxClientNameLength}
              name="clientName"
              onChange={(event) => setClientName(event.target.value)}
              value={clientName}
            />
            {errors.clientName && (
              <p role="alert" id="visit-client-error">
                {errors.clientName}
              </p>
            )}
          </div>
        )}
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="text-lg font-semibold">Услуги</legend>
        {items.map(({ key, serviceId, quantity }, index) => {
          const service = byId.get(serviceId)
          return (
            <div
              className="work-row grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2"
              key={key}
            >
              <div className="grid min-w-0 gap-1.5 text-sm">
                <label htmlFor={`visit-service-${key}`}>Услуга {index + 1}</label>
                <select
                  className="work-input"
                  id={`visit-service-${key}`}
                  name="serviceId"
                  onChange={(event) => updateItem(key, { serviceId: event.target.value })}
                  value={serviceId}
                >
                  <option value="">Выбери услугу</option>
                  {Object.entries(serviceCategories).map(([category, label]) => {
                    const options = catalog.filter((entry) => entry.category === category)
                    return (
                      options.length > 0 && (
                        <optgroup key={category} label={label}>
                          {options.map((entry) => (
                            <option key={entry.id} value={entry.id}>
                              {entry.name}
                            </option>
                          ))}
                        </optgroup>
                      )
                    )
                  })}
                </select>
                {service && (
                  <span className="text-xs text-muted">
                    {formatServicePrice(service.priceInGrosze)} за ед.
                  </span>
                )}
              </div>

              <div className="grid gap-1.5 text-sm">
                <label htmlFor={`visit-quantity-${key}`}>
                  Количество <span className="sr-only">для услуги {index + 1}</span>
                </label>
                <div className="flex h-11 items-center gap-0.5">
                  <button
                    aria-label={`Уменьшить количество для услуги ${index + 1}`}
                    className="preview-step-button"
                    disabled={Number(quantity) <= 1}
                    onClick={() => updateItem(key, { quantity: String(Number(quantity) - 1) })}
                    type="button"
                  >
                    −
                  </button>
                  <input
                    className="work-input preview-quantity text-center tabular-nums"
                    id={`visit-quantity-${key}`}
                    inputMode="numeric"
                    maxLength={3}
                    name="quantity"
                    onBlur={() => {
                      if (Number(quantity) < 1) updateItem(key, { quantity: '1' })
                    }}
                    onChange={(event) =>
                      updateItem(key, { quantity: event.target.value.replace(/[^0-9]/g, '') })
                    }
                    value={quantity}
                  />
                  <button
                    aria-label={`Увеличить количество для услуги ${index + 1}`}
                    className="preview-step-button"
                    disabled={Number(quantity) >= 999}
                    onClick={() =>
                      updateItem(key, { quantity: String(Math.max(1, Number(quantity)) + 1) })
                    }
                    type="button"
                  >
                    +
                  </button>
                </div>
                <button
                  aria-label={`Удалить услугу ${index + 1}`}
                  className="min-h-7 justify-self-end text-xs text-muted underline underline-offset-2 hover:text-foreground"
                  onClick={() =>
                    setItems((current) => current.filter((item) => item.key !== key))
                  }
                  type="button"
                >
                  Удалить
                </button>
              </div>
            </div>
          )
        })}
        {errors.services && (
          <p role="alert" className="mt-2 text-sm">
            {errors.services}
          </p>
        )}
        <button
          className="work-button mt-3"
          onClick={() => {
            const key = nextRow.current++
            setItems((current) => [...current, { key, serviceId: '', quantity: '1' }])
          }}
          type="button"
        >
          <span aria-hidden="true">+</span> Добавить услугу
        </button>
      </fieldset>

      <div className="grid grid-cols-2 items-start gap-3">
        <div className="grid gap-1.5 text-sm">
          <label htmlFor="visit-total">Стоимость услуг, zł</label>
          <input
            aria-invalid={Boolean(errors.total)}
            aria-describedby={
              errors.total
                ? 'visit-total-error'
                : override === undefined
                  ? undefined
                  : 'visit-calculated-total'
            }
            className="work-input tabular-nums"
            id="visit-total"
            inputMode="decimal"
            onBlur={() => {
              if (!override?.trim()) setOverride(undefined)
            }}
            onChange={(event) => setOverride(event.target.value)}
            value={override ?? decimalFormat.format(subtotal / 100)}
          />
          {override !== undefined && (
            <p className="text-xs text-muted" id="visit-calculated-total">
              По каталогу {formatServicePrice(subtotal)}
            </p>
          )}
          {errors.total && (
            <p role="alert" id="visit-total-error">
              {errors.total}
            </p>
          )}
        </div>
        <div className="grid gap-1.5 text-sm">
          <label htmlFor="visit-tips">Чаевые, zł</label>
          <input
            aria-invalid={Boolean(errors.tips)}
            aria-describedby={errors.tips ? 'visit-tips-error' : undefined}
            className="work-input tabular-nums"
            id="visit-tips"
            inputMode="decimal"
            name="tips"
            onChange={(event) => setTips(event.target.value)}
            placeholder="0,00"
            value={tips}
          />
          {errors.tips && (
            <p role="alert" id="visit-tips-error">
              {errors.tips}
            </p>
          )}
        </div>
      </div>
      {errors.form && (
        <p role="alert" className="text-sm">
          {errors.form}
        </p>
      )}
      <SubmitButton className="work-button work-button-primary w-full" disabled={saved}>
        Сохранить посещение
      </SubmitButton>
    </ActivityForm>
  )
}
