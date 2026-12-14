'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ChoiceList } from '@/components/ui/controls'
import { DateField, MonthField } from '@/components/ui/date-field'
import { FieldError } from '@/components/ui/form'
import { CalendarIcon } from '@/components/ui/icons'
import { Group, Section } from '@/components/ui/layout'
import { Row, RowIcon } from '@/components/ui/row'
import { Sheet } from '@/components/ui/sheet'
import {
  financeHref,
  financePeriod,
  financePeriodTitle,
  type FinancePeriod,
  type FinancePeriodKind,
} from '@/lib/payouts/period'
import { displayVisitDate, visitDateToIso } from '@/lib/workspace/date'

const options = [
  ['current', 'Текущий месяц'],
  ['month', 'Выбрать месяц'],
  ['all', 'Всё время'],
  ['range', 'Диапазон дат'],
] as const

export function FinancePeriodPicker({
  period,
  today,
  pathname = '/payouts',
}: {
  period: FinancePeriod
  today: string
  pathname?: '/payouts' | '/payouts/history'
}) {
  const router = useRouter()
  const sheet = useRef<HTMLDialogElement>(null)
  const [mode, setMode] = useState<FinancePeriodKind>(period.kind)
  const [error, setError] = useState('')
  const [opening, setOpening] = useState(0)
  const start = period.kind === 'all' ? `${today.slice(0, 7)}-01` : period.start

  return (
    <>
      <Group>
        <Row
          title="Период"
          subtitle={financePeriodTitle(period)}
          chevron
          leading={
            <RowIcon>
              <CalendarIcon />
            </RowIcon>
          }
          onClick={() => {
            setMode(period.kind)
            setError('')
            setOpening((previous) => previous + 1)
            sheet.current?.showModal()
          }}
        />
      </Group>

      <Sheet ref={sheet} title="Период">
        <form
          key={opening}
          className="ds-section-stack"
          onSubmit={(event) => {
            event.preventDefault()
            const fields = new FormData(event.currentTarget)
            const month = fields.get('month')
            const rawFrom = fields.get('from')
            const rawTo = fields.get('to')
            const from = typeof rawFrom === 'string' ? visitDateToIso(rawFrom) : null
            const to = typeof rawTo === 'string' ? visitDateToIso(rawTo) : null
            if (mode === 'range' && (!from || !to || from > to)) {
              setError('Дата окончания должна быть не раньше даты начала.')
              return
            }
            sheet.current?.close()
            router.push(
              financeHref(financePeriod({ period: mode, month, from, to }, today), pathname),
              {
                scroll: false,
              },
            )
          }}
        >
          <Section>
            <ChoiceList
              label="Период финансов"
              options={options}
              value={mode}
              onChange={(value) => {
                setMode(value)
                setError('')
              }}
            />
          </Section>
          {mode === 'month' && (
            <Section>
              <MonthField initialMonth={start.slice(0, 7)} label="Месяц" />
            </Section>
          )}
          {mode === 'range' && (
            <Section
              invalid={Boolean(error)}
              footer={<FieldError id="finance-range-error">{error}</FieldError>}
            >
              <DateField
                name="from"
                label="Начало периода"
                initialDate={displayVisitDate(start)}
                describedBy={error ? 'finance-range-error' : undefined}
              />
              <DateField
                name="to"
                label="Конец периода"
                initialDate={displayVisitDate(period.end)}
                describedBy={error ? 'finance-range-error' : undefined}
              />
            </Section>
          )}
          <Button type="submit" variant="secondary" block>
            Применить
          </Button>
        </form>
      </Sheet>
    </>
  )
}
