import NextAuth, { type Session } from 'next-auth'
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server'
import { authConfig } from './auth.config'

const authorize: (
  request: NextRequest & { auth: Session | null },
  event: NextFetchEvent,
) => Response = (request) => {
  if (!request.auth?.user?.id) return NextResponse.redirect(new URL('/signin', request.url))
  return NextResponse.next()
}

const checkSession = NextAuth(authConfig).auth(authorize)

export function proxy(request: NextRequest, event: NextFetchEvent) {
  if (!process.env.AUTH_SECRET?.trim()) {
    return NextResponse.redirect(new URL('/signin', request.url))
  }
  return checkSession(request, event)
}

export const config = {
  matcher: [
    '/((?!api/auth(?:/|$)|api/health(?:/|$)|signin(?:/|$)|_next/static|_next/image|favicon\\.ico$|icon1?$|apple-icon$|manifest\\.webmanifest$).*)',
  ],
}
