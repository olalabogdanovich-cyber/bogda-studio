<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# BOGDA: правила проекта

BOGDA — приватная мобильная CRM для nail-студии и мастера маникюра: посещения, клиенты, услуги, выплаты. Интерфейс и документация на русском. `CLAUDE.md` только ссылается на этот файл, поэтому все правила для агентов пишутся здесь.

## Стек и процесс

- Next.js 16 App Router (Turbopack), React 19, TypeScript strict, Tailwind CSS 4, Auth.js v5 (Google + allowlist), Neon Postgres + Drizzle.
- Маршруты в `src/app`, доменный код в `src/lib/<домен>/`: запросы (`queries.ts`) отдельно от серверных действий (`actions.ts`). Интерфейс — в `src/components`.
- Требования и изменения ведутся в OpenSpec (`openspec/`). Новое поведение сначала оформляется как изменение, потом реализуется и архивируется.
- Перед завершением работы: `npm run typecheck`, `npm run lint`, `npm run test`, `npx prettier --check src`, а для изменений интерфейса ещё `npm run build`.
- Скиллы проекта лежат в `.agents/skills/` (их читает Codex), а в `.claude/skills/` — симлинки на них для Claude Code. Свой скилл — `bogda-ui-check`: проверка интерфейса в браузере.
- `.env.local` обычно указывает на ветку Neon `production`: данные, которые создаются при локальной проверке, и миграции попадают в рабочую базу.

## Дизайн-система (обязательно)

Интерфейс собирается только из компонентов `src/components/ui`. Их стили и токены лежат в `src/components/ui/ui.css`. Витрина всех компонентов и состояний — защищённая страница `/design-preview`. Подробное описание — [docs/DESIGN.md](docs/DESIGN.md).

1. **Каркас экрана.** `Screen`, затем `NavBar` (у вложенных экранов), `LargeTitle`, группы из `Section`, `Card`, `Stat`, `MonthSummary`, `EmptyState` и при необходимости `BottomAction`. Других обёрток экрана не нужно.
2. **Уйти с экрана — слева вверху.** Просмотр: `NavBar back={{ label: 'Раздел' }}` с шевроном «‹». Форма: `NavBar back={{ label: 'Отмена', cancel: true }}`.
3. **Действие над объектом или разделом — справа вверху.** «Изменить» — `Button variant="plain"` в `NavBar action`. «+» — `IconButton` в `LargeTitle action`.
4. **Главное действие — одно на экран.** Заливная кнопка `primary` в `BottomAction` внизу, в зоне большого пальца.
5. **Формы открываются без нижнего меню.** Маршрут формы лежит вне группы `(sections)`, экран — `Screen cta="standalone"`, отправка — `SubmitButton` внутри `BottomAction standalone`. Форма оборачивается в `ActivityForm className="contents"`.
6. **Опасное действие — последним блоком экрана.** Компонент `ConfirmAction`: красная строка в отдельной карточке и подтверждение в выдвижной панели, серверное действие передаётся как `action={deleteX.bind(null, id)}`. Особый сценарий (например, конфликт версий у посещения) собирается так же из `Row tone="danger"` и `Sheet`. `window.confirm` не используем.
7. **Списки — строки в карточках.** `Row` внутри `Section` или `Card`: слева `Avatar` или `RowIcon`, в центре название и подпись, справа сумма. Строка, которая открывает экран, получает `href` и шеврон.
8. **Ошибки формы.** Карточка с ошибкой — `Section invalid`, причина — `FieldError` под ней (`footer`). Кнопку сохранения не выключаем из-за незаполненных полей: сервер отвечает ошибкой, экран прокручивается к ней.
9. **Пустые и недоступные состояния** — только `EmptyState` с иконкой, заголовком, пояснением и не больше чем одним действием.
10. **Выбор.** 2–3 коротких варианта — `Segmented`; длинные подписи — `ChoiceList`; количество — `Stepper`; дата — `DateField`, дата и время — `DateField initialTime`; месяц — `MonthField` или `MonthSummary`; выбор из каталога и «Ещё» — `Sheet`.
11. **Цвета, тени, скругления и размеры шрифта — только из дизайн-системы.** Токены `--ds-*` или утилиты `text-muted`, `text-faint`, `bg-surface`, `text-accent`, `text-danger`, `border-line`. Tailwind на экранах — только для раскладки: `flex`, `grid`, `gap-*`, отступы.
12. **Форматы.** Суммы — `formatServicePrice` («420,00 zł»), даты — помощники из `src/lib/workspace/date.ts` («Сегодня, 4 декабря», «Декабрь 2026»), склонения — `src/lib/workspace/plural.ts`.
13. **Новый компонент или вариант** сначала добавляется в `src/components/ui` и `ui.css`, показывается на `/design-preview` и описывается в `docs/DESIGN.md`. Только после этого он появляется на экранах. Одноразовые стили на экране не пишем.
14. **Проверка интерфейса.** Обязательны `npm run typecheck`, `lint`, `test` и `build`. Проверка в браузере — по скиллу [`bogda-ui-check`](.agents/skills/bogda-ui-check/SKILL.md) и необязательна: она дорогая по токенам. Если playwriter доступен, после изменения экранов прогоните дешёвый текстовый смоук `scripts/ui-smoke.js`. Сценарии с записью и скриншоты (390 и 375 px, десктоп, светлая и тёмная тема) нужны для изменений дизайн-системы или когда об этом просят. Если браузер недоступен или бюджет ограничен, пропустите эту проверку и напишите в отчёте, что в браузере не проверено и как проверить вручную.

## Тексты интерфейса

- К пользователю обращаемся на «вы» везде: подписи, кнопки, подсказки, пустые состояния и сообщения об ошибках из `src/lib/*/actions.ts`. Например: «Введите имя или псевдоним.», «Выберите категорию.», «Не удалось сохранить выплату. Попробуйте ещё раз.»
- «Вы» пишем со строчной буквы. Глаголы — в повелительной форме на «-те»: «Добавьте», «Откройте».
- Пишем коротко и по делу: одна причина и одно действие, без канцелярита. Кнопка называет действие: «Сохранить посещение», «Удалить».
- О человеке, который пришёл на маникюр, говорим «клиент», а не «клиентка»: приходят и мужчины. «Новый клиент», «Мой клиент», «Клиент салона», «Последний визит 3 декабря», без форм вроде «приходила». Это касается и спецификаций.
- В спецификациях OpenSpec о пользователе говорим в третьем лице: «мастер».
