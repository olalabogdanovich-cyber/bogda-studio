/* global state, context, waitForPageLoad, getLatestLogs */
// Смоук всех экранов BOGDA для playwriter, см. .agents/skills/bogda-ui-check.
//   playwriter session new --tab-group bogda
//   playwriter -s <номер> --timeout 120000 -f scripts/ui-smoke.js
// Ничего не меняет в данных. Печатает по строке на экран: код ответа, заголовок,
// горизонтальное переполнение и ошибки консоли. Адрес — BOGDA_URL, по умолчанию localhost:3000.

const base = process.env.BOGDA_URL ?? 'http://localhost:3000'
if (!state.page || state.page.isClosed()) state.page = await context.newPage()
const page = state.page
await page.setViewportSize({ width: 390, height: 844 })

// Ошибки, которые даёт не приложение: расширения браузера, подсказки React и Next.
const noise = /hydrat|React DevTools|\[HMR\]|Fast Refresh|data-gr-|data-identra/i
let failures = 0

async function check(path) {
  const response = await page.goto(base + path, { waitUntil: 'domcontentloaded' })
  await waitForPageLoad({ page, timeout: 10000 })
  const status = response?.status() ?? 0
  const url = page.url().replace(base, '')
  if (url.startsWith('/signin') && path !== '/signin') {
    console.log(`✗ ${path} → вход. Войдите в приложение в этом Chrome и запустите снова.`)
    return false
  }
  const title = await page
    .locator('main h1')
    .first()
    .innerText({ timeout: 5000 })
    .catch(() => '—')
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  )
  const errors = (await getLatestLogs({ page, sinceLastCall: true })).filter(
    (line) => /\[error\]|pageerror/i.test(line) && !noise.test(line),
  )
  const ok = status === 200 && title !== '—' && !overflow && errors.length === 0
  if (!ok) failures++
  const notes = [
    overflow && 'горизонтальная прокрутка',
    ...errors.map((line) => line.split('\n')[0].slice(0, 160)),
  ].filter(Boolean)
  console.log(`${ok ? '✓' : '✗'} ${status} ${path} — ${title.replace(/\s+/g, ' ')}`)
  for (const note of notes) console.log(`    ${note}`)
  return true
}

/** Первая ссылка на подробности на текущей странице, например /visits/<id>. */
async function firstLink(prefix) {
  const hrefs = await page
    .locator(`main a[href^="${prefix}/"]`)
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')))
  return hrefs.find((href) => /\/[0-9a-f-]{36}$/.test(href ?? '')) ?? null
}

await getLatestLogs({ page, sinceLastCall: true })
const sections = [
  ['/visits', '/visits'],
  ['/clients', '/clients'],
  ['/services', '/services'],
  ['/payouts', '/payouts'],
  ['/techniques', '/techniques'],
]
const details = []
if (await check('/')) {
  for (const [path, prefix] of sections) {
    await check(path)
    const link = await firstLink(prefix)
    if (link) details.push(link)
  }
  for (const path of [
    '/visits/new',
    '/clients/new',
    '/services/new',
    '/payouts/new',
    '/settings',
    '/techniques/new',
  ])
    await check(path)
  for (const link of details) {
    await check(link)
    if (link.startsWith('/visits/') || link.startsWith('/clients/')) await check(`${link}/edit`)
  }
  await check('/design-preview')
  console.log(failures ? `Итог: проблем — ${failures}` : 'Итог: все экраны в порядке')
}
await page.goto(base + '/', { waitUntil: 'domcontentloaded' })
