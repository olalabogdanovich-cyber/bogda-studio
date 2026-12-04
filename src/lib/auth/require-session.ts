import { redirect } from 'next/navigation'
import { auth } from '@/auth'

export async function requireSession() {
  if (!(await auth())?.user?.id) redirect('/signin')
}
