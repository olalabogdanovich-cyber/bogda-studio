import { ReloadButton } from './reload-button'

export function BuildFooter() {
  const version = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7)

  return (
    <footer className="flex items-center justify-center gap-2 text-sm text-muted">
      {version && <span>Сборка {version}</span>}
      <ReloadButton />
    </footer>
  )
}
