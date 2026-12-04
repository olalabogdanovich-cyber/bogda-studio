'use client'

import type { ComponentProps, ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { buttonAttrs, type ButtonVariant } from './button'

/**
 * Кнопка отправки формы. Пока форма отправляется, все её кнопки выключены,
 * а нажатая помечена aria-busy.
 */
export function SubmitButton({
  variant = 'primary',
  block = true,
  name,
  value,
  disabled,
  children,
  ...props
}: {
  variant?: ButtonVariant
  block?: boolean
  children: ReactNode
} & Omit<ComponentProps<'button'>, 'type' | 'children' | 'className'>) {
  const { pending, data } = useFormStatus()
  const busy = pending && (!name || value == null || data?.get(name) === String(value))

  return (
    <button
      {...props}
      {...buttonAttrs(variant, block)}
      type="submit"
      name={name}
      value={value}
      disabled={pending || disabled}
      aria-busy={busy || undefined}
    >
      {children}
    </button>
  )
}
