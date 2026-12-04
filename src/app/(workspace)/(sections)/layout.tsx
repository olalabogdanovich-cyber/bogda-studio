import type { ReactNode } from 'react'
import { AppNav } from '@/components/app-nav'

export default function SectionsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <AppNav />
    </>
  )
}
