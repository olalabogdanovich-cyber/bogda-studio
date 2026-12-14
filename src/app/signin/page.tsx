import { signIn } from '@/auth'
import { ActivityForm } from '@/components/activity'
import { FormMessage, Hint } from '@/components/ui/form'
import { BrandWordmark, Group, Screen } from '@/components/ui/layout'
import { SubmitButton } from '@/components/ui/submit-button'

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
    <Screen cta="none" center>
      <Group>
        <div className="grid gap-6 p-6 text-center">
          <div className="grid gap-2">
            <h1 className="ds-wordmark">
              <BrandWordmark />
            </h1>
            <p className="ds-subhead">Приватная CRM для nail-студии</p>
          </div>
          <ActivityForm
            action={async () => {
              'use server'
              await signIn('google', { redirectTo: '/' })
            }}
          >
            <SubmitButton disabled={!ready}>Войти через Google</SubmitButton>
          </ActivityForm>
          {!ready && <Hint>Вход через Google пока недоступен.</Hint>}
          <FormMessage>{errorText}</FormMessage>
        </div>
      </Group>
    </Screen>
  )
}
