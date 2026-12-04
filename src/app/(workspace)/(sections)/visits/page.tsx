import { VisitList } from '@/components/visit-list'
import { listVisits } from '@/lib/visits/queries'

export default async function HistoryPage() {
  const visits = await listVisits()

  return (
    <main className="flex-1">
      <h1 className="work-heading">История</h1>
      <VisitList visits={visits} empty="Здесь появится история посещений." />
    </main>
  )
}
