import { requireSession } from '@/lib/auth/require-session'

export default async function PayoutsPage() {
  await requireSession()

  return (
    <main className="flex-1">
      <h1 className="work-heading">Выплаты</h1>
      <p className="work-row mt-2 text-sm text-muted">Здесь появятся выплаты работодателя.</p>
    </main>
  )
}
