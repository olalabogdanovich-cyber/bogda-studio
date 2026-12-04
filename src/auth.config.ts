import type { NextAuthConfig } from 'next-auth'
import Google from 'next-auth/providers/google'
import { isAllowedEmail } from './lib/auth/allowlist'

// Эту конфигурацию использует proxy. Здесь нет адаптера или драйвера Postgres.
export const authConfig = {
  providers: [Google],
  session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 180 },
  pages: { signIn: '/signin', error: '/signin' },
  callbacks: {
    signIn({ user, account, profile }) {
      return (
        account?.provider === 'google' &&
        profile?.email_verified === true &&
        isAllowedEmail(user.email, process.env.ALLOWED_EMAILS ?? '')
      )
    },
    jwt({ token, user }) {
      if (user?.id) token.uid = user.id
      return token
    },
    session({ session, token }) {
      if (typeof token.uid === 'string') session.user.id = token.uid
      return session
    },
  },
} satisfies NextAuthConfig
