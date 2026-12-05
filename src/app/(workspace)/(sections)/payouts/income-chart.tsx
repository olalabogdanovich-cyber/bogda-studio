'use client'

import { useState } from 'react'
import { BarChart } from '@/components/ui/bar-chart'
import { Segmented } from '@/components/ui/controls'
import { ExpandableRow } from '@/components/ui/expandable-row'
import { Section } from '@/components/ui/layout'
import { Row } from '@/components/ui/row'
import { TrendNote } from '@/components/ui/stat'
import { trendPercent, type IncomePeriod, type IncomeUnit } from '@/lib/payouts/income'
import { formatServicePrice } from '@/lib/services/catalog'
import { monthTitle } from '@/lib/workspace/date'

const units = [
  ['week', 'Недели'],
  ['month', 'Месяцы'],
] as const

const shortMonths = [
  'янв',
  'фев',
  'мар',
  'апр',
  'май',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
]
const dayMonth = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})
const monthsDative = [
  'январю',
  'февралю',
  'марту',
  'апрелю',
  'маю',
  'июню',
  'июлю',
  'августу',
  'сентябрю',
  'октябрю',
  'ноябрю',
  'декабрю',
]

const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`)
const total = (period: IncomePeriod) => period.accrued + period.tips

function barLabel(period: IncomePeriod, unit: IncomeUnit) {
  return unit === 'month'
    ? shortMonths[toDate(period.start).getUTCMonth()]
    : String(toDate(period.start).getUTCDate())
}

function periodTitle(period: IncomePeriod, unit: IncomeUnit) {
  if (unit === 'month') return monthTitle(period.start.slice(0, 7))
  const end = new Date(toDate(period.start).getTime() + 6 * 86_400_000)
  return `${dayMonth.format(toDate(period.start))} — ${dayMonth.format(end)}`
}

/** Доход по неделям или месяцам: столбики «всего мне» и сводка выбранного периода. */
export function IncomeChart({
  weeks,
  months,
}: {
  weeks: IncomePeriod[]
  months: IncomePeriod[]
}) {
  const [unit, setUnit] = useState<IncomeUnit>('month')
  const periods = unit === 'month' ? months : weeks
  const [selected, setSelected] = useState<Record<IncomeUnit, string>>({
    week: weeks.at(-1)!.start,
    month: months.at(-1)!.start,
  })
  const index = Math.max(
    0,
    periods.findIndex((period) => period.start === selected[unit]),
  )
  const period = periods[index]
  const previous = periods[index - 1]
  const against =
    unit === 'month'
      ? `к ${monthsDative[toDate(previous?.start ?? period.start).getUTCMonth()]}`
      : 'к прошлой неделе'

  return (
    <Section title="Динамика заработка">
      <Segmented label="Период графика" value={unit} options={units} onChange={setUnit} glass />
      <BarChart
        label={unit === 'month' ? 'Доход по месяцам' : 'Доход по неделям'}
        series={['Моя часть', 'Чаевые']}
        selected={period.start}
        onSelect={(key) => setSelected((current) => ({ ...current, [unit]: key }))}
        formatValue={(value) => `${Math.round(value / 100).toLocaleString('ru-RU')} zł`}
        bars={periods.map((item) => ({
          key: item.start,
          label: barLabel(item, unit),
          values: [item.accrued, item.tips],
          description: `${periodTitle(item, unit)}: всего ${formatServicePrice(total(item))}, моя часть ${formatServicePrice(item.accrued)}, чаевые ${formatServicePrice(item.tips)}`,
        }))}
      />
      <div className="ds-divider" />
      <ExpandableRow
        title={periodTitle(period, unit)}
        value={
          <TrendNote
            percent={previous ? trendPercent(total(period), total(previous)) : null}
            against={against}
          />
        }
      >
        <Row compact emphasis title="Всего мне" value={formatServicePrice(total(period))} />
        <Row compact title="Моя часть за услуги" value={formatServicePrice(period.accrued)} />
        <Row compact title="Чаевые" value={formatServicePrice(period.tips)} />
        <Row
          compact
          title="Посещений · услуг"
          value={`${period.visits} · ${period.services}`}
        />
        <Row
          compact
          title="Средний чек"
          value={
            period.visits
              ? formatServicePrice(Math.round(period.servicesTotal / period.visits))
              : '—'
          }
        />
      </ExpandableRow>
    </Section>
  )
}
