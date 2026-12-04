'use client'

import type { ReactNode } from 'react'

export type ChartBar = {
  key: string
  /** Подпись под столбиком: «дек», «30». */
  label: string
  /** Части стопки снизу вверх, по порядку серий. */
  values: number[]
  /** Доступное имя столбика со всеми значениями — значения не зависят от цвета. */
  description: string
}

/** Круглая вершина шкалы: 1, 2, 2,5, 5 × 10ⁿ не меньше максимума. */
function niceMax(value: number) {
  if (value <= 0) return 1
  const power = 10 ** Math.floor(Math.log10(value))
  const step = [1, 2, 2.5, 5, 10].find((candidate) => candidate * power >= value)!
  return step * power
}

/**
 * Столбиковый график со стопками: тонкие столбики, скруглённая вершина, зазор 2 px между
 * частями, одна линия шкалы, легенда для двух и более серий и подпись значения только
 * у выбранного столбика. Цвета — токены --ds-chart-1, --ds-chart-2 (по порядку серий).
 */
export function BarChart({
  label,
  bars,
  series,
  selected,
  onSelect,
  formatValue,
}: {
  label: string
  bars: ChartBar[]
  series: string[]
  selected?: string
  onSelect?: (key: string) => void
  formatValue: (value: number) => ReactNode
}) {
  const totals = bars.map((bar) => bar.values.reduce((sum, value) => sum + value, 0))
  const top = niceMax(Math.max(...totals))

  return (
    <figure className="ds-chart" aria-label={label}>
      <div className="ds-chart-plot">
        <div className="ds-chart-grid" aria-hidden="true">
          <span>{formatValue(top)}</span>
        </div>
        <div className="ds-chart-bars" role="group" aria-label={label}>
          {bars.map((bar, index) => {
            const total = totals[index]
            const isSelected = bar.key === selected
            return (
              <button
                key={bar.key}
                type="button"
                className="ds-bar"
                aria-pressed={isSelected}
                aria-label={bar.description}
                onClick={() => onSelect?.(bar.key)}
              >
                <span className="ds-bar-tip" aria-hidden="true">
                  {isSelected && total > 0 ? formatValue(total) : null}
                </span>
                <span className="ds-bar-area" aria-hidden="true">
                  <span className="ds-bar-stack" style={{ height: `${(total / top) * 100}%` }}>
                    {bar.values
                      .map((value, seriesIndex) => ({ value, seriesIndex }))
                      .filter(({ value }) => value > 0)
                      .reverse()
                      .map(({ value, seriesIndex }) => (
                        <span
                          key={seriesIndex}
                          className="ds-bar-part"
                          data-series={seriesIndex + 1}
                          style={{ flexGrow: value }}
                        />
                      ))}
                  </span>
                </span>
                <span className="ds-bar-label" aria-hidden="true">
                  {bar.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      {series.length > 1 && (
        <figcaption className="ds-legend">
          {series.map((name, index) => (
            <span key={name}>
              <i data-series={index + 1} aria-hidden="true" />
              {name}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  )
}
