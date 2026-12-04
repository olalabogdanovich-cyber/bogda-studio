'use client'

export function ReloadButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="min-h-11 px-3 font-medium underline-offset-4 hover:underline"
    >
      Обновить
    </button>
  )
}
