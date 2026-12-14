'use client'

import { CheckIcon, MinusIcon, PlusIcon, TrashIcon } from './icons'

/** Сегментированный переключатель для 2–3 взаимоисключающих вариантов в карточке. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  glass,
}: {
  label: string
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (value: T) => void
  glass?: boolean | 'accent'
}) {
  return (
    <div
      className="ds-segmented"
      role="group"
      aria-label={label}
      data-glass={glass || undefined}
    >
      {options.map(([option, text]) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

/**
 * Выбор одного варианта из списка строк с галочкой. Для вариантов с длинными подписями.
 * Значение уходит в форму через скрытое поле name.
 */
export function ChoiceList<T extends string>({
  name,
  label,
  value,
  options,
  onChange,
}: {
  name?: string
  label: string
  value: T | ''
  options: readonly (readonly [T, string])[]
  onChange: (value: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label}>
      {name && <input type="hidden" name={name} value={value} />}
      {options.map(([option, text]) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          className="ds-row"
          onClick={() => onChange(option)}
        >
          <span className="ds-row-main">
            <span className="ds-row-title">{text}</span>
          </span>
          {value === option && (
            <span className="ds-check">
              <CheckIcon />
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

/**
 * Выбор нескольких вариантов галочками в строках карточки, например слои технологии.
 * name отправляет каждое отмеченное значение отдельным скрытым полем.
 */
export function CheckList<T extends string>({
  name,
  label,
  values,
  options,
  onChange,
}: {
  name?: string
  label: string
  values: readonly T[]
  options: readonly (readonly [T, string])[]
  onChange: (values: T[]) => void
}) {
  return (
    <div role="group" aria-label={label}>
      {name &&
        values.map((value) => <input key={value} type="hidden" name={name} value={value} />)}
      {options.map(([option, text]) => {
        const checked = values.includes(option)
        return (
          <button
            key={option}
            type="button"
            role="checkbox"
            aria-checked={checked}
            className="ds-row"
            onClick={() =>
              onChange(
                checked
                  ? values.filter((value) => value !== option)
                  : options
                      .map(([value]) => value)
                      .filter((value) => value === option || values.includes(value)),
              )
            }
          >
            <span className="ds-check-box" data-checked={checked ? '' : undefined}>
              {checked && <CheckIcon size={16} />}
            </span>
            <span className="ds-row-main">
              <span className="ds-row-title">{text}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

/**
 * Счётчик количества. При минимуме вместо «−» стоит корзина, если строку можно убрать.
 * name отправляет значение вместе с формой.
 */
export function Stepper({
  value,
  onChange,
  onRemove,
  label,
  name,
  min = 1,
  max = 999,
  step = 1,
  format = String,
}: {
  value: number
  onChange: (value: number) => void
  onRemove?: () => void
  label: string
  name?: string
  min?: number
  max?: number
  step?: number
  /** Как показать значение, например (value) => `${value}%`. */
  format?: (value: number) => string
}) {
  const removable = onRemove && value <= min
  return (
    <span className="ds-stepper">
      {name && <input type="hidden" name={name} value={value} />}
      {removable ? (
        <button
          type="button"
          data-tone="danger"
          aria-label={`Убрать: ${label}`}
          onClick={onRemove}
        >
          <TrashIcon />
        </button>
      ) : (
        <button
          type="button"
          aria-label={`Меньше: ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          <MinusIcon />
        </button>
      )}
      <output aria-label={`${label}: ${format(value)}`}>{format(value)}</output>
      <button
        type="button"
        aria-label={`Больше: ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + step))}
      >
        <PlusIcon size={20} />
      </button>
    </span>
  )
}
