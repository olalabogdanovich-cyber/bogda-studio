'use client'

import { useEffect, useRef, useState } from 'react'

/** Краткая сводка над нижней навигацией, пока основное значение вне экрана. */
export function FloatingSummary({
  label,
  value,
  targetId,
}: {
  label: string
  value: string
  targetId: string
}) {
  const barRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const bar = barRef.current
    const target = document.getElementById(targetId)
    if (!bar || !target) return

    const navbar = bar.closest('.ds-screen')?.querySelector('.ds-navbar')
    const tabbar = document.querySelector('.ds-tabbar')
    let observer: IntersectionObserver | undefined

    const observe = () => {
      observer?.disconnect()
      const top = navbar?.getBoundingClientRect().height ?? 0
      const bottom = tabbar?.getBoundingClientRect().height ?? 0
      observer = new IntersectionObserver(
        ([entry]) => setVisible(entry.intersectionRatio < 1),
        { rootMargin: `-${top}px 0px -${bottom}px 0px`, threshold: 1 },
      )
      observer.observe(target)
    }

    observe()
    const resizeObserver = new ResizeObserver(observe)
    if (navbar) resizeObserver.observe(navbar)
    if (tabbar) resizeObserver.observe(tabbar)

    return () => {
      resizeObserver.disconnect()
      observer?.disconnect()
    }
  }, [targetId])

  return (
    <div ref={barRef} className="ds-floating-summary" hidden={!visible} aria-hidden="true">
      <div className="ds-floating-summary-content">
        <span>{label}</span>
        <span>{value}</span>
      </div>
    </div>
  )
}
