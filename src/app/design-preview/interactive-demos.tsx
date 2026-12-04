'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ConfirmAction } from '@/components/ui/confirm-action'
import { CheckList, ChoiceList, Segmented, Stepper } from '@/components/ui/controls'
import { DateField, MonthField } from '@/components/ui/date-field'
import { ExpandableRow } from '@/components/ui/expandable-row'
import { PlusIcon } from '@/components/ui/icons'
import { Section } from '@/components/ui/layout'
import { Row } from '@/components/ui/row'
import { Sheet } from '@/components/ui/sheet'
import { ThemeSwitch } from '@/components/ui/theme'
import { workspaceDate } from '@/lib/workspace/date'

const modes = [
  ['one', 'Первый'],
  ['two', 'Второй'],
  ['three', 'Третий'],
] as const

const choices = [
  ['manicure', 'Маникюр'],
  ['pedicure', 'Педикюр'],
  ['extras', 'Дополнительные услуги'],
] as const

/** Интерактивные компоненты витрины: состояние живёт только на этой странице. */
export function InteractiveDemos() {
  const [mode, setMode] = useState<(typeof modes)[number][0]>('one')
  const [choice, setChoice] = useState<(typeof choices)[number][0] | ''>('manicure')
  const [quantity, setQuantity] = useState(1)
  const [removed, setRemoved] = useState(false)
  const [share, setShare] = useState(40)
  const [layers, setLayers] = useState<string[]>(['base', 'color', 'top'])
  const sheet = useRef<HTMLDialogElement>(null)

  return (
    <>
      <Section title="Переключатели">
        <Segmented label="Пример" value={mode} options={modes} onChange={setMode} />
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
