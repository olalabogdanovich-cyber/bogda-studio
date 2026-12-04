import type { ComponentProps, ReactNode } from 'react'

/**
 * Поле в строке карточки: подпись слева, значение справа. Для сумм и коротких значений.
 * Подпись связана с полем через id.
 */
export function InlineField({
  id,
  label,
  suffix,
  ...input
}: { id: string; label: string; suffix?: string } & Omit<
  ComponentProps<'input'>,
  'id' | 'className'
>) {
  return (
    <div className="ds-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="ds-field-input" {...input} />
      {suffix && <span className="ds-suffix">{suffix}</span>}
    </div>
  )
}

/** Поле на всю ширину карточки: имя, название, поиск. Подпись сверху необязательна. */
export function TextField({
  id,
  label,
  icon,
  ...input
}: { id: string; label?: string; icon?: ReactNode } & Omit<
  ComponentProps<'input'>,
  'id' | 'className'
>) {
  return (
    <>
      {label && (
        <label className="ds-label" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="ds-input-row">
        {icon}
        <input
          id={id}
          className="ds-input"
          aria-label={label ? undefined : input.placeholder}
          {...input}
        />
      </div>
    </>
  )
}

/** Многострочное поле на всю ширину карточки, например заметка. */
export function TextArea({
  id,
  label,
  ...textarea
}: { id: string; label?: string } & Omit<ComponentProps<'textarea'>, 'id' | 'className'>) {
  return (
    <>
      {label && (
        <label className="ds-label" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="ds-input-row">
        <textarea
          id={id}
          className="ds-textarea"
          aria-label={label ? undefined : textarea.placeholder}
          {...textarea}
        />
      </div>
    </>
  )
}

/** Причина ошибки под карточкой. id связывает её с полем через aria-describedby. */
export function FieldError({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null
  return (
    <p className="ds-error" id={id} role="alert">
      {children}
    </p>
  )
}

/** Пояснение под карточкой. */
export function Hint({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p className="ds-hint" id={id}>
      {children}
    </p>
  )
}

/** Сообщение формы целиком, например «Не удалось сохранить». */
export function FormMessage({ children }: { children?: ReactNode }) {
  if (!children) return null
  return (
    <p className="ds-error" role="alert">
      {children}
    </p>
  )
}
