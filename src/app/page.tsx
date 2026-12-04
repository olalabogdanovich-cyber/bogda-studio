import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { AppNav } from '@/components/app-nav'
import { BuildFooter } from '@/components/build-footer'
import { SignOut } from '@/components/sign-out'

export const dynamic = 'force-dynamic'

export default async function Home() {
  if (!(await auth())?.user?.id) redirect('/signin')

  return (
    <div className="app-shell flex flex-col">
      <header className="flex flex-col gap-5 border-b border-line pb-5">
        <p className="text-xl font-semibold tracking-[0.16em]">BOGDA</p>
        <AppNav />
      </header>
      <main className="flex-1" aria-label="Главная" />
      <SignOut />
      <BuildFooter />
    </div>
  )
}
