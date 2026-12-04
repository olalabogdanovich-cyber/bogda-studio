'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { Button } from '@/components/ui/button'
import { Segmented, Stepper } from '@/components/ui/controls'
import { DateField } from '@/components/ui/date-field'
import { FieldError, FormMessage, Hint, InlineField, TextField } from '@/components/ui/form'
import { PlusIcon, SearchIcon } from '@/components/ui/icons'
import { BottomAction, Section } from '@/components/ui/layout'
import { Avatar, Row } from '@/components/ui/row'
import { Sheet } from '@/components/ui/sheet'
import { SubmitButton } from '@/components/ui/submit-button'
import { matchingClients, maxClientNameLength, type ClientOption } from '@/lib/clients/fields'
import {
  formatServicePrice,
  parseServicePrice,
  serviceCategories,
  type ServiceCategory,
} from '@/lib/services/catalog'
import { createVisit, updateVisit, type VisitErrors } from '@/lib/visits/actions'

type CatalogService = {
  id: string
  name: string
  category: ServiceCategory
  priceInGrosze: number
}
type SavedItem = {
  position: number
  serviceId: string
  name: string
  unitPriceInGrosze: number
  quantity: number
}
type VisitItem = { key: number; serviceId: string; quantity: number; original?: SavedItem }
type EditValues = {
  revision: number
  client: ClientOption | null
  items: SavedItem[]
  totalInGrosze: number
  tipsInGrosze: number
}
type ClientMode = 'existing' | 'new' | 'one-off'

const clientModes = [
  ['existing', 'Из списка'],
  ['new', 'Новая'],
  ['one-off', 'Разовый визит'],
] as const

const decimalFormat = new Intl.NumberFormat('ru-RU', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const toDecimal = (grosze: number) => decimalFormat.format(grosze / 100)

export function VisitForm({
  id,
  initialDate,
  clients,
  catalog,
  edit,
}: {
  id: string
  initialDate: string
  clients: ClientOption[]
  catalog: CatalogService[]
  edit?: EditValues
}) {
  const router = useRouter()
  const picker = useRef<HTMLDialogElement>(null)
  const [clientMode, setClientMode] = useState<ClientMode>(
    edit && !edit.client ? 'one-off' : 'existing',
  )
  const [client, setClient] = useState<ClientOption | null>(edit?.client ?? null)
  const [query, setQuery] = useState('')
  const [clientName, setClientName] = useState('')
  const [items, setItems] = useState<VisitItem[]>(
    () =>
      edit?.items.map((row, key) => ({
        key,
        serviceId: row.serviceId,
        quantity: row.quantity,
        original: row,
      })) ?? [],
  )
  const nextRow = useRef(items.length)
  const [override, setOverride] = useState<string | undefined>(() => {
    const savedSubtotal = edit?.items.reduce(
      (sum, row) => sum + row.unitPriceInGrosze * row.quantity,
      0,
    )
    return edit && edit.totalInGrosze !== savedSubtotal
      ? toDecimal(edit.totalInGrosze)
      : undefined
  })
  const [tips, setTips] = useState(edit?.tipsInGrosze ? toDecimal(edit.tipsInGrosze) : '')
  const [errors, setErrors] = useState<VisitErrors>({})
  const [saved, setSaved] = useState(false)

  const byId = new Map(catalog.map((service) => [service.id, service]))
  const priceOf = ({ original, serviceId }: VisitItem) =>
    original?.serviceId === serviceId
      ? original.unitPriceInGrosze
      : (byId.get(serviceId)?.priceInGrosze ?? 0)
  const nameOf = ({ original, serviceId }: VisitItem) =>
    original?.serviceId === serviceId ? original.name : (byId.get(serviceId)?.name ?? '')
  const subtotal = items.reduce((total, item) => total + priceOf(item) * item.quantity, 0)
  const totalValue = override === undefined ? subtotal : parseServicePrice(override)
  const tipsValue = tips.trim() ? parseServicePrice(tips) : 0
  const matches = query.trim() ? matchingClients(clients, query).slice(0, 6) : []

  // После ответа сервера экран прокручивается к первой карточке с ошибкой.
  useEffect(() => {
    if (Object.values(errors).some(Boolean)) {
      document
        .querySelector('.ds-card[data-invalid]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [errors])

  function clearError(...keys: (keyof VisitErrors)[]) {
    setErrors((current) => {
      const next = { ...current }
      for (const key of keys) delete next[key]
      return next
    })
  }

  function addService(serviceId: string) {
    setItems((current) =>
      current.some((item) => item.serviceId === serviceId)
        ? current.map((item) =>
            item.serviceId === serviceId
              ? { ...item, quantity: Math.min(item.quantity + 1, 999) }
              : item,
          )
        : [...current, { key: nextRow.current++, serviceId, quantity: 1 }],
    )
    clearError('services')
    picker.current?.close()
  }

  function setQuantity(key: number, quantity: number) {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, quantity } : item)),
    )
  }

  function formatOnBlur(value: string, set: (value: string | undefined) => void) {
    const parsed = parseServicePrice(value)
    if (parsed !== null) set(toDecimal(parsed))
  }

  return (
    <ActivityForm
      className="contents"
      noValidate
      action={async (data) => {
        if (saved) return false
        try {
          const result = edit
            ? await updateVisit(id, edit.revision, data)
            : await createVisit(data)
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
      <input type="hidden" name="clientMode" value={clientMode} />
      <input
        type="hidden"
        name="clientId"
        value={clientMode === 'existing' ? (client?.id ?? '') : ''}
      />
      <input type="hidden" name="override" value={override ?? ''} />

      <Section
        title="Когда"
        invalid={Boolean(errors.date)}
        footer={<FieldError id="visit-date-error">{errors.date}</FieldError>}
      >
        <DateField
          initialDate={initialDate}
          describedBy={errors.date ? 'visit-date-error' : undefined}
        />
      </Section>

      <Section
        title="Клиентка"
        invalid={Boolean(errors.client || errors.clientName || errors.clientNote)}
        footer={
          <FieldError id="visit-client-error">
            {errors.client ?? errors.clientName ?? errors.clientNote}
          </FieldError>
        }
      >
        <Segmented
          label="Кого записываем"
          value={clientMode}
          options={clientModes}
          onChange={(mode) => {
            setClientMode(mode)
            clearError('client', 'clientName', 'clientNote')
          }}
        />

        {clientMode === 'existing' && (
          <div className="ds-divider">
            {client ? (
              <Row
                leading={<Avatar name={client.name} />}
                title={client.name}
                subtitle="Выбрана"
                selected
                value={
                  <span className="ds-link" role="presentation">
                    Изменить
                  </span>
                }
                onClick={() => {
                  setClient(null)
                  setQuery('')
                }}
                label={`Клиентка ${client.name}. Изменить`}
              />
            ) : (
              <>
                <TextField
                  id="visit-client-search"
                  type="search"
                  icon={<SearchIcon />}
                  placeholder="Найти по имени"
                  autoComplete="off"
                  value={query}
                  aria-describedby={errors.client ? 'visit-client-error' : undefined}
                  onChange={(event) => setQuery(event.target.value)}
                />
                {matches.map((option) => (
                  <Row
                    key={option.id}
                    leading={<Avatar name={option.name} />}
                    title={option.name}
                    onClick={() => {
                      setClient(option)
                      clearError('client')
                    }}
                  />
                ))}
                {query.trim() && matches.length === 0 && (
                  <Row
                    tone="accent"
                    title={
                      <>
                        <PlusIcon size={20} />
                        Новая клиентка «{query.trim()}»
                      </>
                    }
                    onClick={() => {
                      setClientMode('new')
                      setClientName(query.trim().slice(0, maxClientNameLength))
                      clearError('client')
                    }}
                  />
                )}
              </>
            )}
          </div>
        )}

        {clientMode === 'new' && (
          <div className="ds-divider">
            <TextField
              id="visit-client-name"
              name="clientName"
              placeholder="Имя или псевдоним"
              maxLength={maxClientNameLength}
              value={clientName}
              aria-invalid={Boolean(errors.clientName)}
              aria-describedby={errors.clientName ? 'visit-client-error' : undefined}
              onChange={(event) => {
                setClientName(event.target.value)
                clearError('clientName')
              }}
            />
          </div>
        )}

        {clientMode === 'one-off' && (
          <div className="ds-divider ds-card-body">
            <p className="ds-subhead">Посещение попадёт в историю без карточки клиентки.</p>
          </div>
        )}
      </Section>

      <Section
        title="Услуги"
        aside={items.length > 0 ? formatServicePrice(subtotal) : undefined}
        invalid={Boolean(errors.services)}
        footer={<FieldError>{errors.services}</FieldError>}
      >
        {items.map((item) => {
          const name = nameOf(item)
          const price = priceOf(item)
          return (
            <div className="ds-row" key={item.key}>
              <input type="hidden" name="serviceId" value={item.serviceId} />
              {edit && (
                <input
                  type="hidden"
                  name="originalPosition"
                  value={item.original?.position ?? ''}
                />
              )}
              <span className="ds-row-main">
                <span className="ds-row-title">{name}</span>
                <span className="ds-row-sub">
                  {formatServicePrice(price)}
                  {item.quantity > 1 &&
                    ` × ${item.quantity} = ${formatServicePrice(price * item.quantity)}`}
                </span>
              </span>
              <Stepper
                name="quantity"
                label={name}
                value={item.quantity}
                onChange={(quantity) => setQuantity(item.key, quantity)}
                onRemove={() =>
                  setItems((current) => current.filter((entry) => entry.key !== item.key))
                }
              />
            </div>
          )
        })}
        <Row
          tone="accent"
          title={
            <>
              <PlusIcon size={20} />
              Добавить услугу
            </>
          }
          onClick={() => picker.current?.showModal()}
        />
      </Section>

      <Section
        title="Оплата"
        invalid={Boolean(errors.total || errors.tips)}
        footer={
          <>
            {override !== undefined && parseServicePrice(override) !== subtotal && (
              <Hint id="visit-calculated-total">
                По услугам {formatServicePrice(subtotal)} ·{' '}
                <button type="button" onClick={() => setOverride(undefined)}>
                  Рассчитать заново
                </button>
              </Hint>
            )}
            <FieldError id="visit-total-error">{errors.total ?? errors.tips}</FieldError>
          </>
        }
      >
        <InlineField
          id="visit-total"
          label="Стоимость услуг"
          suffix="zł"
          inputMode="decimal"
          value={override ?? toDecimal(subtotal)}
          aria-invalid={Boolean(errors.total)}
          aria-describedby={
            errors.total
              ? 'visit-total-error'
              : override !== undefined
                ? 'visit-calculated-total'
                : undefined
          }
          onChange={(event) => {
            setOverride(event.target.value)
            clearError('total')
          }}
          onBlur={() => {
            if (!override?.trim()) setOverride(undefined)
            else formatOnBlur(override, setOverride)
          }}
        />
        <InlineField
          id="visit-tips"
          name="tips"
          label="Чаевые"
          suffix="zł"
          inputMode="decimal"
          placeholder="0,00"
          value={tips}
          aria-invalid={Boolean(errors.tips)}
          aria-describedby={errors.tips ? 'visit-total-error' : undefined}
          onChange={(event) => {
            setTips(event.target.value)
            clearError('tips')
          }}
          onBlur={() => formatOnBlur(tips, (value) => setTips(value ?? ''))}
        />
        <Row
          compact
          emphasis
          title="Вместе с чаевыми"
          value={
            totalValue === null || tipsValue === null
              ? '—'
              : formatServicePrice(totalValue + tipsValue)
          }
        />
      </Section>

      <FormMessage>{errors.form ?? errors.conflict}</FormMessage>
      {errors.conflict && (
        <Button
          variant="secondary"
          block
          href={`/visits/${id}/edit`}
          onClick={() => router.refresh()}
        >
          Открыть актуальную версию
        </Button>
      )}

      <BottomAction standalone>
        <SubmitButton disabled={saved || Boolean(errors.conflict)}>
          {edit ? 'Сохранить изменения' : 'Сохранить посещение'}
        </SubmitButton>
      </BottomAction>

      <Sheet ref={picker} title="Добавить услугу">
        {(Object.entries(serviceCategories) as [ServiceCategory, string][]).map(
          ([category, label]) => {
            const options = catalog.filter((service) => service.category === category)
            if (!options.length) return null
            return (
              <Section key={category} title={label}>
                {options.map((service) => {
                  const added = items.find((item) => item.serviceId === service.id)
                  return (
                    <Row
                      key={service.id}
                      title={service.name}
                      subtitle={added ? `Уже в посещении: ${added.quantity}` : undefined}
                      value={formatServicePrice(service.priceInGrosze)}
                      checked={Boolean(added)}
                      onClick={() => addService(service.id)}
                    />
                  )
                })}
              </Section>
            )
          },
        )}
      </Sheet>
    </ActivityForm>
  )
}
