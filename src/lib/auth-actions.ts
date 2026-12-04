'use server'

import { auth, signOut } from '@/auth'
import { redirect } from 'next/navigation'

export async function signOutAction() {
  if (!(await auth())?.user?.id) redirect('/signin')
  await signOut({ redirectTo: '/signin' })
}
