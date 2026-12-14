# BOGDA

BOGDA — приватная CRM для nail-студии и мастера маникюра. Базовый каркас использует Next.js 16, React 19, TypeScript, Tailwind CSS 4, Auth.js и Neon Postgres с Drizzle ORM.

## Локальный запуск

```sh
npm ci
npm run dev
```

Приложение доступно на `http://localhost:3000`. Переменные окружения описаны в `.env.example`. Рабочие значения хранятся в `.env.local`.

Для настройки Neon свяжите рабочую папку с проектом и сохраните только строки подключения Postgres:

```sh
neon login
neon link --org-id org-polished-star-58218887 --project-id falling-queen-26607062 --branch production --yes --no-env-pull --no-config
umask 077
neon env pull --branch production --file .env.local --env DATABASE_URL --env DATABASE_URL_UNPOOLED >/dev/null 2>&1
```

`DATABASE_URL` — пулленное соединение приложения. `DATABASE_URL_UNPOOLED` — прямое соединение для локальных миграций. Для `AUTH_SECRET` нужен случайный секрет не менее 32 байт. `ALLOWED_EMAILS` содержит разрешённые email через запятую. Пустой список запрещает вход всем.

В Google Cloud Console создайте OAuth client типа **Web application**, сохраните ID и секрет в `AUTH_GOOGLE_ID` и `AUTH_GOOGLE_SECRET` и добавьте оба URI перенаправления:

```text
http://localhost:3000/api/auth/callback/google
https://<домен>/api/auth/callback/google
```

`GET /api/health` возвращает HTTP 200, когда обязательные переменные заданы и проверка базы прошла. В остальных случаях возвращается HTTP 503. В ответе — только признаки наличия переменных и доступности базы.

## Команды

| Команда               | Назначение                                      |
| --------------------- | ----------------------------------------------- |
| `npm run dev`         | Локальный сервер                                |
| `npm run build`       | Продакшн-сборка без подключения к базе          |
| `npm run start`       | Запуск продакшн-сборки                          |
| `npm run typecheck`   | Генерация типов маршрутов и проверка TypeScript |
| `npm run lint`        | ESLint                                          |
| `npm run test`        | Тесты `node:test`                               |
| `npm run db:generate` | Генерация миграции из `src/db/schema.ts`        |
| `npm run db:migrate`  | Применение миграций через прямое соединение     |
| `npm run db:studio`   | Drizzle Studio                                  |
| `npm run db:backup`   | JSON-снимок четырёх таблиц Auth.js в `backups/` |

## Миграции и копии

Сгенерируйте миграцию командой `npm run db:generate`, проверьте SQL и примените `npm run db:migrate`. В рабочей конфигурации прямое соединение указывает на ветку `production`, поэтому изменения попадут в рабочую базу. Перед миграцией, которая затрагивает существующие данные, выполните `npm run db:backup`. Файлы копий исключены из Git и могут содержать данные входа.

## Деплой и установка

Импортируйте репозиторий в Vercel и добавьте `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` и `ALLOWED_EMAILS` в настройки окружения нужного деплоя. При использовании доверенного прокси настройте `AUTH_TRUST_HOST=true`, если это необходимо для Auth.js. Добавьте HTTPS-адрес callback в Google Cloud Console. Миграции запускаются локально. Панель «Ещё» показывает короткий `VERCEL_GIT_COMMIT_SHA` в строке «Обновить приложение», когда Vercel его предоставляет.

На iPhone откройте приложение в Safari и выберите **Поделиться → На экран «Домой»**. На Android откройте меню браузера и выберите установку приложения. Вход в установленной PWA выполняется через Google. Приложению нужен доступ к сети.

## Структура

Страницы и API находятся в `src/app`, библиотека компонентов дизайн-системы — в `src/components/ui` (витрина: `/design-preview`), компоненты приложения — в `src/components`, авторизация и схема — в `src/auth*.ts` и `src/db`. SQL-миграции хранятся в `drizzle/`. Архитектура и дизайн-система описаны в [docs/DESIGN.md](docs/DESIGN.md), правила для агентов — в [AGENTS.md](AGENTS.md), требования и сценарии — в OpenSpec.

[Как начать и завершить изменение через OpenSpec](docs/OPENSPEC.md)
