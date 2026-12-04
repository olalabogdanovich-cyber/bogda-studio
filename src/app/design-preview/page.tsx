import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { Button, IconButton } from '@/components/ui/button'
import { FieldError, Hint, InlineField, TextArea, TextField } from '@/components/ui/form'
import { ClockIcon, PlusIcon, SearchIcon, TagIcon, WalletIcon } from '@/components/ui/icons'
import {
  Card,
  CardText,
  EmptyState,
  Footnote,
  LargeTitle,
  NavBar,
  Screen,
  Section,
} from '@/components/ui/layout'
import { Avatar, Row, RowIcon } from '@/components/ui/row'
import { MonthSummary, SectionLink, Stat } from '@/components/ui/stat'
import { InteractiveDemos } from './interactive-demos'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'BOGDA · библиотека компонентов' }

const swatches = [
  ['--ds-bg', 'Фон экрана'],
  ['--ds-surface', 'Карточка'],
  ['--ds-surface-2', 'Поле, нажатие'],
  ['--ds-text', 'Текст'],
  ['--ds-text-2', 'Подпись'],
  ['--ds-text-3', 'Плейсхолдер'],
  ['--ds-accent', 'Акцент'],
  ['--ds-accent-soft', 'Мягкий акцент'],
  ['--ds-danger', 'Опасное действие'],
  ['--ds-own-soft', 'Мой клиент'],
  ['--ds-chart-1', 'График: серия 1'],
  ['--ds-chart-2', 'График: серия 2'],
  ['--ds-brand', 'Знак приложения'],
] as const

/**
 * Витрина дизайн-системы: все компоненты из src/components/ui во всех состояниях.
 * Новый компонент сначала появляется здесь, потом на экранах.
 */
export default async function DesignSystemPage() {
  if (!(await auth())?.user?.id) redirect('/signin')

  return (
    <Screen cta="none">
      <NavBar back={{ href: '/', label: 'Главная' }} />
      <LargeTitle
        eyebrow="Дизайн-система"
        title="Компоненты"
        subtitle="Экраны собираются только из них. Правила — в AGENTS.md."
      />

      <Section title="Цвета">
        {swatches.map(([token, label]) => (
          <Row
            key={token}
            compact
            leading={
              <span
                className="ds-row-icon"
                style={{
                  background: `var(${token})`,
                  boxShadow: 'inset 0 0 0 1px var(--ds-line)',
                }}
              />
            }
            title={label}
            valueNote={token}
          />
        ))}
      </Section>

      <Section title="Текст">
        <div className="ds-card-body">
          <p className="ds-eyebrow">Надзаголовок · 13</p>
          <p className="ds-title-1">Заголовок · 34</p>
          <p className="ds-section-title">Раздел · 20</p>
          <p>Строка · 17</p>
          <p className="ds-subhead">Подпись · 15</p>
          <p className="ds-footnote">Сноска · 13</p>
        </div>
      </Section>

      <Section title="Кнопки">
        <div className="ds-card-body ds-stack">
          <Button block>
            <PlusIcon />
            Главное действие
          </Button>
          <Button variant="secondary" block>
            Дополнительное
          </Button>
          <Button variant="danger" block>
            Подтвердить удаление
          </Button>
          <Button block disabled>
            Недоступно
          </Button>
          <div className="flex items-center justify-between">
            <Button variant="plain">Изменить</Button>
            <span className="flex gap-3">
              <IconButton label="Добавить">
                <PlusIcon />
              </IconButton>
              <IconButton label="Недоступно" disabled>
                <PlusIcon />
              </IconButton>
            </span>
          </div>
        </div>
      </Section>

      <Section title="Строки" aside={<SectionLink href="/">Ссылка в заголовке</SectionLink>}>
        <Row title="Просто строка" />
        <Row title="С подписью" subtitle="Подпись под названием" value="160,00 zł" />
        <Row
          href="/design-preview"
          leading={<Avatar name="Анна Ковальчик" />}
          title="Анна Ковальчик"
          subtitle="Открывает экран — шеврон"
          value="180,00 zł"
          valueNote="Сегодня"
        />
        <Row
          leading={<Avatar name="Зося Новак" own />}
          title="Зося Новак"
          subtitle="Мой клиент — золотистый аватар"
        />
        <Row
          href="/design-preview"
          stacked
          leading={<Avatar name="Мария Лис" />}
          title="Мария Лис"
          subtitle="stacked: Укрепление гелем S, Снятие гель-лака, Дизайн × 2 — подпись на всю ширину"
          value="260,00 zł"
          valueNote="Сегодня · 14:20"
        />
        <Row leading={<Avatar name={null} />} title="Разовый визит" subtitle="Без карточки" />
        <Row
          leading={
            <RowIcon>
              <WalletIcon />
            </RowIcon>
          }
          title="С иконкой"
          subtitle="Разделы, настройки"
        />
        <Row title="Выбранный вариант" checked />
        <Row title="Выделенная строка" selected />
        <Row compact title="Компактная" value="20,00 zł" />
        <Row compact emphasis title="Итог" value="200,00 zł" />
      </Section>
      <Card>
        <Row tone="danger" title="Опасное действие — последним блоком" />
      </Card>

      <Stat label="Сводка" value="320,00 zł" note="Подпись под суммой">
        <Row compact title="Расшифровка" value="2" />
        <Row compact title="Ещё строка" value="20,00 zł" />
      </Stat>
      <MonthSummary
        label="Декабрь 2026"
        note="5 посещений"
        prevHref="/design-preview"
        nextHref={null}
        figures={[
          { label: 'Стоимость услуг', value: '840,00 zł' },
          { label: 'Чаевые', value: '30,00 zł' },
        ]}
      />

      <Section title="Поля">
        <TextField id="demo-name" placeholder="Поле на всю ширину" />
        <TextField id="demo-search" type="search" icon={<SearchIcon />} placeholder="Поиск" />
        <InlineField id="demo-amount" label="Сумма" suffix="zł" placeholder="0,00" />
        <TextArea id="demo-note" placeholder="Многострочная заметка" rows={3} />
      </Section>
      <Section
        title="Поле с ошибкой"
        invalid
        footer={
          <>
            <Hint>Пояснение под карточкой.</Hint>
            <FieldError>Причина ошибки — под карточкой, красным.</FieldError>
          </>
        }
      >
        <InlineField
          id="demo-invalid"
          label="Чаевые"
          suffix="zł"
          defaultValue="abc"
          aria-invalid
        />
      </Section>

      <InteractiveDemos />

      <Section title="Текст в карточке">
        <CardText>
          Заметка клиента сохраняет переносы строк.{'\n'}Например: любит нюдовые оттенки.
        </CardText>
      </Section>

      <EmptyState
        icon={<ClockIcon />}
        title="Пустое состояние"
        text="Иконка, заголовок, пояснение и одно действие."
        action={
          <Button variant="secondary" href="/design-preview">
            Действие
          </Button>
        }
      />
      <EmptyState icon={<TagIcon />} title="Без действия" text="Когда делать нечего." />

      <Footnote center>Все компоненты — в src/components/ui</Footnote>
    </Screen>
  )
}
