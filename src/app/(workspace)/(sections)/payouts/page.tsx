import { IconButton } from '@/components/ui/button'
import { PlusIcon } from '@/components/ui/icons'
import { LargeTitle, Screen, Section } from '@/components/ui/layout'
import { Hint } from '@/components/ui/form'
import { Row } from '@/components/ui/row'
import { Stat } from '@/components/ui/stat'
import { financeHref, financePeriod, financePeriodTitle } from '@/lib/payouts/period'
import { employerDebt, financePeriodSummary, incomeByPeriod } from '@/lib/payouts/queries'
import { formatServicePrice } from '@/lib/services/catalog'
import { dayMonthLabel, displayVisitDate, workspaceDate } from '@/lib/workspace/date'
import { FinancePeriodPicker } from './finance-period-picker'
import { IncomeChart } from './income-chart'

export default async function PayoutsPage({ searchParams }: PageProps<'/payouts'>) {
  const today = workspaceDate().iso
  const period = financePeriod(await searchParams, today)
  const [debt, summary, weeks, months] = await Promise.all([
    employerDebt(period.end),
    financePeriodSummary(period),
    incomeByPeriod('week', today),
    incomeByPeriod('month', today),
  ])
  const overpaid = debt.overpaid > BigInt(0)

  return (
    <Screen>
      <LargeTitle
        title="Финансы"
        action={
          <IconButton
            variant="glass"
            label="Добавить выплату"
            href={financeHref(period, '/payouts/new')}
          >
            <PlusIcon />
          </IconButton>
        }
      />
      <FinancePeriodPicker key={financeHref(period)} period={period} today={today} />
      <Stat
        label="Общий заработок"
        value={formatServicePrice(summary.total)}
        note={financePeriodTitle(period)}
        featured
      />
      <IncomeChart weeks={weeks} months={months} />
      <Section title="Показатели за период">
        <Row compact title="Общий оборот" value={formatServicePrice(summary.turnover)} />
        <Row compact title="Заработок от услуг" value={formatServicePrice(summary.accrued)} />
        <Row compact title="Чаевые" value={formatServicePrice(summary.tips)} />
        <Row compact title="Количество посещений" value={String(summary.visits)} />
      </Section>
      <Section
        title="Расчёты с работодателем"
        footer={
          debt.unpaidSince && (
            <Hint>Не оплачены посещения с {dayMonthLabel(debt.unpaidSince, today)}</Hint>
          )
        }
      >
        <Row
          href={financeHref(period, '/payouts/history')}
          title="Выплаты работодателя"
          value={formatServicePrice(summary.paid)}
        />
        <Row
          title={overpaid ? 'Переплата' : 'Задолженность работодателя'}
          subtitle={`На ${displayVisitDate(period.end)}`}
          value={formatServicePrice(overpaid ? debt.overpaid : debt.outstanding)}
        />
      </Section>
    </Screen>
  )
}
