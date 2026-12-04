'use client'

import { CheckIcon, MinusIcon, PlusIcon, TrashIcon } from './icons'

/** Сегментированный переключатель для 2–3 взаимоисключающих вариантов в карточке. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (value: T) => void
}) {
  return (
    <div className="ds-segmented" role="group" aria-label={label}>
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
  name: string
  label: string
  value: T | ''
  options: readonly (readonly [T, string])[]
  onChange: (value: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label}>
      <input type="hidden" name={name} value={value} />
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
