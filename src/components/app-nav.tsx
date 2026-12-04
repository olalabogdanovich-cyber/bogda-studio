import Link from 'next/link'

export function AppNav() {
  return (
    <nav aria-label="Разделы приложения" className="flex">
      <Link
        href="/"
        aria-current="page"
        className="inline-flex min-h-11 items-center rounded-full bg-surface px-4 text-sm font-medium"
      >
        Главная
      </Link>
    </nav>
  )
}
