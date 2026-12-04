'use client'

import type { ComponentProps } from 'react'
import { useFormStatus } from 'react-dom'

export function SubmitButton({
  className = '',
  name,
  value,
  ...props
}: ComponentProps<'button'>) {
  const { pending, data } = useFormStatus()
  const busy = pending && (!name || value == null || data?.get(name) === String(value))

  return (
    <button
      {...props}
      type="submit"
      name={name}
      value={value}
      disabled={pending || props.disabled}
      aria-busy={busy || undefined}
      className={`min-h-11 rounded-full px-4 transition active:scale-[0.97] ${className} ${
        busy ? 'ring-2 ring-accent' : pending ? 'opacity-40' : ''
      }`}
    />
  )
}
