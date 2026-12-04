import type { ReactNode } from 'react'
import { AppTabBar } from '@/components/app-tab-bar'

/** Разделы с нижним меню. Формы лежат вне этой группы и открываются без меню. */
export default function SectionsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <AppTabBar version={process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7)} />
    </>
  )
}
