import type { ReactNode } from 'react'
import { AppTabBar } from '@/components/app-tab-bar'
import { getPayoutPercent } from '@/lib/settings/queries'

/** Разделы с нижним меню. Формы лежат вне этой группы и открываются без меню. */
export default async function SectionsLayout({ children }: { children: ReactNode }) {
  const payoutPercent = await getPayoutPercent()
  return (
    <>
      {children}
      <AppTabBar
        version={process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7)}
        payoutPercent={payoutPercent}
      />
    </>
  )
}
