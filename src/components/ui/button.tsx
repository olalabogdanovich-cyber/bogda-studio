import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'plain' | 'danger'

type ButtonProps = {
  variant?: ButtonVariant
  block?: boolean
  pill?: boolean
  children: ReactNode
} & (
  | ({ href: string } & Omit<ComponentProps<typeof Link>, 'href' | 'children'>)
  | ({ href?: undefined } & Omit<ComponentProps<'button'>, 'children'>)
)

export function buttonAttrs(variant: ButtonVariant, block?: boolean, pill?: boolean) {
  return {
    className: 'ds-button',
    'data-variant': variant,
    'data-block': block ? '' : undefined,
    'data-pill': pill ? '' : undefined,
  }
}

/**
 * Кнопка или ссылка в виде кнопки.
 * primary — одно главное действие на экране, secondary — дополнительное,
 * plain — действие в верхней панели, danger — подтверждение необратимого действия.
 * Для отправки формы используйте SubmitButton.
 */
export function Button({ variant = 'primary', block, pill, children, ...props }: ButtonProps) {
  const attrs = buttonAttrs(variant, block, pill)
  if (props.href !== undefined) {
    return (
      <Link {...props} {...attrs}>
        {children}
      </Link>
    )
  }
  const { type = 'button', ...rest } = props
  return (
    <button type={type} {...rest} {...attrs}>
      {children}
    </button>
  )
}

/** Круглая кнопка с иконкой, например «+» справа от заголовка раздела. */
export function IconButton({
  label,
  plain,
  variant,
  href,
  disabled,
  children,
  ...props
}: {
  label: string
  plain?: boolean
  variant?: 'glass'
  href?: string | null
  children: ReactNode
} & Omit<ComponentProps<'button'>, 'children'>) {
  const attrs = {
    className: 'ds-icon-button',
    'aria-label': label,
    title: label,
    'data-variant': plain ? 'plain' : variant,
  }
  if (href) {
    return (
      <Link href={href} {...attrs}>
        {children}
      </Link>
    )
  }
  if (href === null) {
    return (
      <span role="link" aria-disabled="true" {...attrs}>
        {children}
      </span>
    )
  }
  return (
    <button type="button" disabled={disabled} {...props} {...attrs}>
      {children}
    </button>
  )
}
