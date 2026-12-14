'use client'

import { useRef, useState } from 'react'
import { AccountButton } from '@/components/ui/account'
import { BarChart } from '@/components/ui/bar-chart'
import { Button } from '@/components/ui/button'
import { ConfirmAction } from '@/components/ui/confirm-action'
import { CheckList, ChoiceList, Segmented, Stepper } from '@/components/ui/controls'
import { DateField, MonthField } from '@/components/ui/date-field'
import { ExpandableRow } from '@/components/ui/expandable-row'
import { Hint, TextField } from '@/components/ui/form'
import { PlusIcon } from '@/components/ui/icons'
import { AppHeader, Section } from '@/components/ui/layout'
import { TrendNote } from '@/components/ui/stat'
import { Row } from '@/components/ui/row'
import { Sheet } from '@/components/ui/sheet'
import { ThemeSwitch } from '@/components/ui/theme'
import { workspaceDate } from '@/lib/workspace/date'

const modes = [
  ['one', 'Первый'],
  ['two', 'Второй'],
  ['three', 'Третий'],
] as const

const periods = [
  ['week', 'Недели'],
  ['month', 'Месяцы'],
] as const

const choices = [
  ['manicure', 'Маникюр'],
  ['pedicure', 'Педикюр'],
  ['extras', 'Дополнительные услуги'],
] as const

const demoMonths = [
  ['июл', 820, 90],
  ['авг', 640, 60],
  ['сен', 910, 120],
  ['окт', 1040, 110],
  ['ноя', 980, 140],
  ['дек', 1120, 160],
] as const

const visitClientModes = [
  ['existing', 'Из списка'],
  ['new', 'Новый'],
  ['one-off', 'Разовый визит'],
] as const

export function OpenClientChoiceDemo() {
  const [mode, setMode] = useState<(typeof visitClientModes)[number][0]>('existing')

  return (
    <Section title="Клиент">
      <Segmented
        label="Кого записываем"
        value={mode}
        options={visitClientModes}
        onChange={setMode}
      />
      {mode === 'existing' && (
        <Row title="Анна Ковальчик" subtitle="Последний визит 3 декабря" />
      )}
      {mode === 'new' && (
        <TextField
          id="demo-open-client-name"
          label="Имя клиента"
          placeholder="Имя или псевдоним"
        />
      )}
      {mode === 'one-off' && <Hint>Посещение попадёт в историю без карточки клиента.</Hint>}
    </Section>
  )
}

/** Интерактивные компоненты витрины: состояние живёт только на этой странице. */
export function InteractiveDemos() {
  const [mode, setMode] = useState<(typeof modes)[number][0]>('one')
  const [period, setPeriod] = useState<(typeof periods)[number][0]>('week')
  const [choice, setChoice] = useState<(typeof choices)[number][0] | ''>('manicure')
  const [quantity, setQuantity] = useState(1)
  const [removed, setRemoved] = useState(false)
  const [share, setShare] = useState(40)
  const [month, setMonth] = useState('дек')
  const [layers, setLayers] = useState<string[]>(['base', 'color', 'top'])
  const sheet = useRef<HTMLDialogElement>(null)

  return (
    <>
      <Section title="Переключатели">
        <Segmented label="Пример" value={mode} options={modes} onChange={setMode} />
        <Segmented
          label="Период графика"
          value={period}
          options={periods}
          onChange={setPeriod}
          glass
        />
        <div className="ds-divider">
          <ThemeSwitch />
        </div>
      </Section>

      <Section title="Выбор из списка">
        <ChoiceList
          name="demo-choice"
          label="Пример выбора"
          value={choice}
          options={choices}
          onChange={setChoice}
        />
      </Section>

      <Section title="График">
        <BarChart
          label="Пример: доход по месяцам"
          series={['Моя часть', 'Чаевые']}
          selected={month}
          onSelect={setMonth}
          formatValue={(value) => `${value} zł`}
          bars={demoMonths.map(([label, mine, tips]) => ({
            key: label,
            label,
            values: [mine, tips],
            description: `${label}: моя часть ${mine} zł, чаевые ${tips} zł`,
          }))}
        />
        <div className="ds-divider" />
        <Row
          compact
          title="Декабрь 2026"
          value={<TrendNote percent={12} against="к ноябрю" />}
        />
      </Section>

      <Section title="Несколько галочек">
        <CheckList
          label="Слои"
          values={layers}
          options={[
            ['base', 'База'],
            ['color', 'Цвет'],
            ['top', 'Топ'],
          ]}
          onChange={setLayers}
        />
      </Section>

      <Section title="Количество">
        {removed ? (
          <Row
            tone="accent"
            title={
              <>
                <PlusIcon size={20} />
                Вернуть строку
              </>
            }
            onClick={() => {
              setQuantity(1)
              setRemoved(false)
            }}
          />
        ) : (
          <div className="ds-row">
            <span className="ds-row-main">
              <span className="ds-row-title">Ремонт ногтя</span>
              <span className="ds-row-sub">При 1 вместо «−» — корзина</span>
            </span>
            <Stepper
              label="Ремонт ногтя"
              value={quantity}
              onChange={setQuantity}
              onRemove={() => setRemoved(true)}
            />
          </div>
        )}
      </Section>

      <Section title="Раскрывающаяся строка">
        <ExpandableRow
          title={`Моя часть · ${share}%`}
          value={`${(420 * share) / 100} zł`}
          highlight={share !== 40}
        >
          <div className="ds-panel-line">
            <span className="ds-subhead">Шаг 5%, значение со знаком «%»</span>
            <Stepper
              label="Процент"
              value={share}
              min={0}
              max={100}
              step={5}
              format={(value) => `${value}%`}
              onChange={setShare}
            />
          </div>
        </ExpandableRow>
      </Section>

      <Section title="Шапка Главной и аккаунт">
        <AppHeader
          action={
            <AccountButton
              name="Богдана Пример"
              email="bogdana@example.com"
              image={null}
              signOutAction={async () => {}}
            />
          }
        />
      </Section>

      <Section title="Дата и время">
        <DateField
          initialDate={workspaceDate().numeric}
          initialTime="14:20"
          name="demo-datetime"
          timeName="demo-time"
        />
      </Section>

      <Section title="Дата и месяц">
        <DateField initialDate={workspaceDate().numeric} name="demo-date" />
        <MonthField
          initialMonth={workspaceDate().iso.slice(0, 7)}
          label="Месяц"
          name="demo-month"
        />
      </Section>

      <Section title="Выдвижная панель">
        <Row
          title="Открыть панель"
          subtitle="Выбор, «Ещё», подтверждение"
          onClick={() => sheet.current?.showModal()}
        />
      </Section>
      <ConfirmAction
        label="Необратимое действие"
        title="Подтвердить действие?"
        message="На витрине действие не выполняется: панель покажет, как выглядит ошибка."
        confirmLabel="Подтвердить"
        action={async () => ({ error: 'Это витрина, действие не выполняется.' })}
        redirectTo="/design-preview"
      />
      <Sheet ref={sheet} title="Выдвижная панель">
        <p className="ds-subhead">
          Закрывается тапом по фону, Escape или кнопкой. Подтверждение необратимого действия
          всегда идёт здесь.
        </p>
        <div className="ds-stack">
          <Button variant="danger" block onClick={() => sheet.current?.close()}>
            Подтвердить
          </Button>
          <Button variant="secondary" block onClick={() => sheet.current?.close()}>
            Отмена
          </Button>
        </div>
      </Sheet>
    </>
  )
}
