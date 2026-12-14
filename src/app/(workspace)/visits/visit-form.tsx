'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { ClientRow, lastVisitLabel } from '@/components/client-row'
import { Button } from '@/components/ui/button'
import { CheckList, ChoiceList, Segmented, Stepper } from '@/components/ui/controls'
import { DateField } from '@/components/ui/date-field'
import { ExpandableRow } from '@/components/ui/expandable-row'
import {
  FieldError,
  FormMessage,
  Hint,
  InlineField,
  TextArea,
  TextField,
} from '@/components/ui/form'
import { PlusIcon, SearchIcon } from '@/components/ui/icons'
import { BottomAction, Section } from '@/components/ui/layout'
import { Avatar, Row } from '@/components/ui/row'
import { Sheet } from '@/components/ui/sheet'
import { SubmitButton } from '@/components/ui/submit-button'
import {
  clientOwnerOptions,
  matchingClients,
  maxClientNameLength,
  maxClientNoteLength,
  type ClientOption,
  type ClientOwner,
} from '@/lib/clients/fields'
import {
  formatServicePrice,
  parseServicePrice,
  serviceCategories,
  type ServiceCategory,
} from '@/lib/services/catalog'
import { visitAccrual } from '@/lib/payouts/percent'
import { createVisit, updateVisit, type VisitErrors } from '@/lib/visits/actions'
import {
  coatingDefectOptions,
  coatingDefectSummary,
  coatingTitle,
  maxCoatingNoteLength,
  type CoatingDefect,
} from '@/lib/visits/coating'
import type { CatalogMaterial, VisitMaterial } from '@/lib/visits/materials'
import {
  techniqueCategories,
  type Technique,
  type TechniqueCategory,
} from '@/lib/visits/technique'
import type { LastServices } from '@/lib/visits/queries'
import { rowDayLabel, workspaceDate } from '@/lib/workspace/date'
import { VisitMaterialFields } from './visit-material-fields'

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
  /** Тип услуги строки, чтобы понять, для какой технологии она. */
  category: ServiceCategory | null
}
type VisitItem = { key: number; serviceId: string; quantity: number; original?: SavedItem }
type EditValues = {
  revision: number
  client: ClientOption | null
  items: SavedItem[]
  totalInGrosze: number
  tipsInGrosze: number
  payoutPercent: number
  techniques: Technique[]
  coatingDefects: CoatingDefect[]
  coatingNote: string | null
  materials: VisitMaterial[]
}
/** name — название технологии из списка, '' — не указано. */
type TechniqueState = { name: string; note: string }
type ClientMode = 'existing' | 'new' | 'one-off'

const clientModes = [
  ['existing', 'Из списка'],
  ['new', 'Новый'],
  ['one-off', 'Разовый визит'],
] as const

const decimalFormat = new Intl.NumberFormat('ru-RU', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const toDecimal = (grosze: number) => decimalFormat.format(grosze / 100)
const clientPage = 8

export function VisitForm({
  id,
  initialDate,
  initialTime,
  clients,
  catalog,
  edit,
  lastServices,
  defaultPercent,
  techniqueOptions,
  materialCatalog,
}: {
  id: string
  initialDate: string
  /** ЧЧ:ММ */
  initialTime: string
  clients: ClientOption[]
  catalog: CatalogService[]
  edit?: EditValues
  /** Услуги прошлого посещения каждого клиента — только для нового посещения. */
  lastServices?: LastServices
  /** Процент мастера по умолчанию: подставляется в новое посещение и стоит первым вариантом. */
  defaultPercent?: number
  /** Список технологий мастера, из которого выбирают технологию посещения. */
  techniqueOptions: { category: TechniqueCategory; name: string }[]
  materialCatalog: CatalogMaterial[]
}) {
  const router = useRouter()
  const form = useRef<HTMLFormElement>(null)
  const picker = useRef<HTMLDialogElement>(null)
  const [clientMode, setClientMode] = useState<ClientMode>(
    edit && !edit.client ? 'one-off' : 'existing',
  )
  // У исправляемого посещения клиент берётся из списка, чтобы видеть дату её последнего визита.
  const [client, setClient] = useState<ClientOption | null>(() =>
    edit?.client ? (clients.find(({ id }) => id === edit.client?.id) ?? edit.client) : null,
  )
  const [query, setQuery] = useState('')
  const [browsing, setBrowsing] = useState(false)
  const [clientLimit, setClientLimit] = useState(clientPage)
  const [prefilled, setPrefilled] = useState(false)
  const [techniques, setTechniques] = useState<Record<TechniqueCategory, TechniqueState>>(
    () => {
      const saved = new Map(
        edit?.techniques.map((technique) => [technique.category, technique]),
      )
      const initial = (category: TechniqueCategory) => ({
        name: saved.get(category)?.name ?? '',
        note: saved.get(category)?.note ?? '',
      })
      return { manicure: initial('manicure'), pedicure: initial('pedicure') }
    },
  )
  const [clientName, setClientName] = useState('')
  const [clientOwner, setClientOwner] = useState<ClientOwner>('salon')
  const [clientNote, setClientNote] = useState('')
  const [coatingDefects, setCoatingDefects] = useState<CoatingDefect[]>(
    edit?.coatingDefects ?? [],
  )
  const [coatingNote, setCoatingNote] = useState(edit?.coatingNote ?? '')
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
  const basePercent = defaultPercent ?? 40
  const [percent, setPercent] = useState(edit?.payoutPercent ?? basePercent)
  const [customPercent, setCustomPercent] = useState(percent !== basePercent && percent !== 100)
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
  const categoryOf = ({ original, serviceId }: VisitItem) =>
    original?.serviceId === serviceId ? original.category : byId.get(serviceId)?.category
  const namesFor = (category: TechniqueCategory) =>
    techniqueOptions
      .filter((option) => option.category === category)
      .map((option) => option.name)
  const presentTechniques = techniqueCategories.filter(([category]) =>
    items.some((item) => categoryOf(item) === category),
  )
  const subtotal = items.reduce((total, item) => total + priceOf(item) * item.quantity, 0)
  const totalValue = override === undefined ? subtotal : parseServicePrice(override)
  const percentChoice = customPercent ? 'custom' : percent === basePercent ? 'default' : 'all'
  const percentOptions =
    basePercent === 100
      ? ([
          ['default', `${basePercent}%`],
          ['custom', 'Другой'],
        ] as const)
      : ([
          ['default', `${basePercent}%`],
          ['all', 'Всё мне'],
          ['custom', 'Другой'],
        ] as const)
  const today = workspaceDate().iso
  const found = query.trim() ? matchingClients(clients, query) : clients
  const visibleClients = found.slice(0, clientLimit)

  // После ответа сервера экран прокручивается к первой секции с ошибкой.
  useEffect(() => {
    if (Object.values(errors).some(Boolean)) {
      form.current
        ?.querySelector('[data-invalid]')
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

  function chooseClient(option: ClientOption) {
    setClient(option)
    setQuery('')
    setBrowsing(false)
    setClientLimit(clientPage)
    clearError('client')
    // Подставляем услуги прошлого посещения, если мастер ещё не выбирала их сама.
    if (!edit && (items.length === 0 || prefilled)) {
      const last = lastServices?.[option.id]
      const previous = (last?.services ?? []).filter(({ serviceId }) => byId.has(serviceId))
      const stillListed = (category: TechniqueCategory) => {
        const name = last?.techniques[category]
        return name && namesFor(category).includes(name) ? name : ''
      }
      setTechniques({
        manicure: { name: stillListed('manicure'), note: '' },
        pedicure: { name: stillListed('pedicure'), note: '' },
      })
      setItems(
        previous.map(({ serviceId, quantity }) => ({
          key: nextRow.current++,
          serviceId,
          quantity,
        })),
      )
      setOverride(undefined)
      setPrefilled(previous.length > 0)
      if (previous.length) clearError('services')
    }
  }

  function addService(serviceId: string) {
    setPrefilled(false)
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

  function updateTechnique(category: TechniqueCategory, patch: Partial<TechniqueState>) {
    setPrefilled(false)
    setTechniques((current) => ({ ...current, [category]: { ...current[category], ...patch } }))
  }

  function setQuantity(key: number, quantity: number) {
    setPrefilled(false)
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
      ref={form}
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

        invalid={Boolean(errors.date || errors.time)}
        footer={<FieldError id="visit-date-error">{errors.date ?? errors.time}</FieldError>}
      >
        <DateField
          initialDate={initialDate}
          initialTime={initialTime}
          describedBy={errors.date || errors.time ? 'visit-date-error' : undefined}
        />
      </Section>

      <Section
        title="Клиент"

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
          <div className="ds-form-part">
            {client ? (
              <Row
                leading={<Avatar name={client.name} own={client.isOwn} />}
                title={client.name}
                subtitle={lastVisitLabel(client.lastVisit, today)}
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
                label={`Клиент ${client.name}. Изменить`}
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
                  aria-invalid={Boolean(errors.client)}
                  aria-describedby={errors.client ? 'visit-client-error' : undefined}
                  aria-expanded={browsing || Boolean(query.trim())}
                  onFocus={() => setBrowsing(true)}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setBrowsing(true)
                    setClientLimit(clientPage)
                  }}
                />
                {(browsing || query.trim()) &&
                  visibleClients.map((option) => (
                    <ClientRow
                      key={option.id}
                      client={option}
                      today={today}
                      onClick={() => chooseClient(option)}
                    />
                  ))}
                {(browsing || query.trim()) && found.length > clientLimit && (
                  <Row
                    tone="accent"
                    title={`Показать ещё ${Math.min(clientPage, found.length - clientLimit)} из ${found.length - clientLimit}`}
                    onClick={() => setClientLimit((limit) => limit + clientPage)}
                  />
                )}
                {browsing && !query.trim() && clients.length === 0 && (
                  <div className="ds-group-body">
                    <p className="ds-subhead">
                      Карточек пока нет. Выберите «Новый» или «Разовый визит».
                    </p>
                  </div>
                )}
                {query.trim() && found.length === 0 && (
                  <Row
                    tone="accent"
                    title={
                      <>
                        <PlusIcon size={20} />
                        Новый клиент «{query.trim()}»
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
          <>
            <div className="ds-form-part">
              <TextField
                id="visit-client-name"
                name="clientName"
                placeholder="Имя или псевдоним"
                maxLength={maxClientNameLength}
                autoComplete="off"
                value={clientName}
                aria-invalid={Boolean(errors.clientName)}
                aria-describedby={errors.clientName ? 'visit-client-error' : undefined}
                onChange={(event) => {
                  setClientName(event.target.value)
                  clearError('clientName')
                }}
              />
            </div>
            <div className="ds-form-part">
              <input type="hidden" name="clientOwner" value={clientOwner} />
              <Segmented
                label="Чей клиент"
                value={clientOwner}
                options={clientOwnerOptions}
                onChange={setClientOwner}
              />
            </div>
            <div className="ds-form-part">
              <TextArea
                id="visit-client-note"
                name="clientNote"
                placeholder="Заметка: предпочтения, аллергии, любимые оттенки"
                maxLength={maxClientNoteLength}
                rows={3}
                value={clientNote}
                aria-invalid={Boolean(errors.clientNote)}
                aria-describedby={errors.clientNote ? 'visit-client-error' : undefined}
                onChange={(event) => {
                  setClientNote(event.target.value)
                  clearError('clientNote')
                }}
              />
            </div>
          </>
        )}

        {clientMode === 'one-off' && (
          <div className="ds-form-part ds-group-body">
            <p className="ds-subhead">Посещение попадёт в историю без карточки клиента.</p>
          </div>
        )}
      </Section>

      <Section
        invalid={Boolean(errors.coating)}
        footer={<FieldError id="visit-coating-error">{errors.coating}</FieldError>}
      >
        {coatingDefects.map((defect) => (
          <input key={defect} type="hidden" name="coatingDefect" value={defect} />
        ))}
        <input type="hidden" name="coatingNote" value={coatingNote} />
        <ExpandableRow
          title={coatingTitle}
          subtitle={coatingDefectSummary(coatingDefects) || 'Нет дефектов'}
        >
          <CheckList
            label="Дефекты предыдущего покрытия"
            options={coatingDefectOptions}
            values={coatingDefects}
            onChange={(values) => {
              setCoatingDefects(values)
              clearError('coating')
            }}
          />
          <TextArea
            id="visit-coating-note"
            label="Комментарий"
            value={coatingNote}
            rows={2}
            maxLength={maxCoatingNoteLength}
            aria-invalid={Boolean(errors.coating)}
            aria-describedby={errors.coating ? 'visit-coating-error' : undefined}
            onChange={(event) => {
              setCoatingNote(event.target.value)
              clearError('coating')
            }}
          />
        </ExpandableRow>
      </Section>

      <Section
        title="Услуги"

        amount={items.length > 0 ? formatServicePrice(subtotal) : undefined}
        invalid={Boolean(errors.services || errors.technique)}
        footer={
          <>
            {prefilled && client?.lastVisit && (
              <Hint>
                Как в прошлый раз (
                {rowDayLabel(client.lastVisit, today).toLocaleLowerCase('ru')}). Проверьте перед
                сохранением.
              </Hint>
            )}
            <FieldError id="visit-services-error">
              {errors.services ?? errors.technique}
            </FieldError>
          </>
        }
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
                onRemove={() => {
                  setPrefilled(false)
                  setItems((current) => current.filter((entry) => entry.key !== item.key))
                }}
              />
            </div>
          )
        })}
        <Row
          tone="accent"
          describedBy={errors.services || errors.technique ? 'visit-services-error' : undefined}
          title={
            <>
              <PlusIcon size={20} />
              Добавить услугу
            </>
          }
          onClick={() => picker.current?.showModal()}
        />
        {presentTechniques.map(([category, label]) => {
          const technique = techniques[category]
          const names = namesFor(category)
          // Сохранённое название, которого уже нет в списке, остаётся доступным в исправлении.
          const options = [
            ...(technique.name && !names.includes(technique.name) ? [technique.name] : []),
            ...names,
          ].map((name) => [name, name] as const)
          return (
            <ExpandableRow
              key={category}
              title={`${label} · ${technique.name || 'не указано'}`}
              subtitle="Как делали"
            >
              {options.length > 0 ? (
                <ChoiceList
                  label={`Технология: ${label.toLocaleLowerCase('ru')}`}
                  value={technique.name}
                  options={[...options, ['', 'Не указано'] as const]}
                  onChange={(name) => updateTechnique(category, { name })}
                />
              ) : (
                <div className="ds-group-body">
                  <p className="ds-subhead">
                    В списке пока нет технологий{' '}
                    {label === 'Маникюр' ? 'маникюра.' : 'педикюра.'}
                  </p>
                </div>
              )}
              <TextArea
                id={`visit-note-${category}`}
                placeholder="Заметка: бренд, эксперимент, что не понравилось"
                rows={2}
                maxLength={2000}
                value={technique.note}
                onChange={(event) => updateTechnique(category, { note: event.target.value })}
              />
            </ExpandableRow>
          )
        })}
        {presentTechniques.map(([category]) => (
          <span key={category} hidden>
            <input
              type="hidden"
              name={`technique.${category}`}
              value={techniques[category].name}
            />
            <input type="hidden" name={`note.${category}`} value={techniques[category].note} />
          </span>
        ))}
      </Section>

      <VisitMaterialFields
        initialMaterials={edit?.materials}
        catalog={materialCatalog}
        error={errors.materials}
        onChange={() => clearError('materials')}
      />

      <Section
        title="Оплата"

        invalid={Boolean(errors.total || errors.tips || errors.percent)}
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
            <FieldError id="visit-total-error">
              {errors.total ?? errors.tips ?? errors.percent}
            </FieldError>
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
        <ExpandableRow
          title={`Моя часть · ${percent}%`}
          describedBy={errors.percent ? 'visit-total-error' : undefined}
          value={
            totalValue === null ? '—' : formatServicePrice(visitAccrual(totalValue, percent))
          }
          highlight={percent !== basePercent}
        >
          <Segmented
            label="Процент мастера"
            value={percentChoice}
            options={percentOptions}
            onChange={(choice) => {
              clearError('percent')
              setCustomPercent(choice === 'custom')
              if (choice === 'default') setPercent(basePercent)
              if (choice === 'all') setPercent(100)
            }}
          />
          {percentChoice === 'custom' && (
            <div className="ds-panel-line">
              <span className="ds-subhead">Процент мастера</span>
              <Stepper
                label="Процент мастера"
                value={percent}
                min={0}
                max={100}
                step={5}
                format={(value) => `${value}%`}
                onChange={setPercent}
              />
            </div>
          )}
        </ExpandableRow>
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
        <input type="hidden" name="payoutPercent" value={percent} />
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
