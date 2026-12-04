import { signIn } from '@/auth'
import { ActivityForm } from '@/components/activity'
import { SubmitButton } from '@/components/submit-button'

const errors: Record<string, string> = {
  AccessDenied: 'Для этого аккаунта Google доступ закрыт.',
  OAuthAccountNotLinked: 'Используйте аккаунт Google, с которым вы входили раньше.',
}

export default async function SignInPage({ searchParams }: PageProps<'/signin'>) {
  const { error } = await searchParams
  const ready = Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim(),
  )
  const errorText =
    typeof error === 'string'
      ? Object.hasOwn(errors, error)
        ? errors[error]
        : 'Не удалось войти. Попробуйте ещё раз.'
      : null

  return (
    <main className="app-shell grid place-items-center">
      <section className="w-full max-w-sm rounded-3xl border border-line bg-surface p-8 text-center">
        <h1 className="text-3xl font-semibold tracking-[0.14em]">BOGDA</h1>
        <p className="mt-3 text-sm text-muted">Приватная CRM для nail-студии</p>
        <ActivityForm
          className="mt-8"
          action={async () => {
            'use server'
            await signIn('google', { redirectTo: '/' })
          }}
        >
          <SubmitButton
            disabled={!ready}
            className="w-full bg-accent text-sm font-semibold text-on-accent disabled:opacity-55"
          >
            Войти через Google
          </SubmitButton>
        </ActivityForm>
        {!ready && (
          <p className="mt-3 text-sm text-muted">Вход через Google пока недоступен.</p>
        )}
        {errorText && (
          <p role="alert" className="mt-3 text-sm text-muted">
            {errorText}
          </p>
        )}
      </section>
    </main>
  )
}
