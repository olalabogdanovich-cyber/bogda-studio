'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'

type Begin = () => (succeeded: boolean) => void
const ActivityContext = createContext<Begin | null>(null)

export function ActivityProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState(0)
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const begin = useCallback<Begin>(() => {
    clearTimeout(timer.current)
    setDone(false)
    setPending((count) => count + 1)

    return (succeeded) => {
      setPending((count) => count - 1)
      if (succeeded) {
        setDone(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setDone(false), 900)
      }
    }
  }, [])

  return (
    <ActivityContext.Provider value={begin}>
      {pending > 0 ? <ActivityBar /> : done && <ActivityBar done />}
      {children}
    </ActivityContext.Provider>
  )
}

export function ActivityBar({ done = false }: { done?: boolean }) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top)] z-50 h-1 overflow-hidden"
    >
      <span className="sr-only">{done ? 'Готово' : 'Загрузка'}</span>
      <div className={`h-full bg-accent ${done ? 'bogda-done w-full' : 'bogda-running'}`} />
    </div>
  )
}

type ActivityFormProps = Omit<ComponentProps<'form'>, 'action'> & {
  action: (data: FormData) => Promise<void | false>
}

export function ActivityForm({ action, ...props }: ActivityFormProps) {
  const begin = useContext(ActivityContext)

  return (
    <form
      {...props}
      action={async (data) => {
        const finish = begin?.()
        let succeeded = false
        try {
          succeeded = (await action(data)) !== false
        } finally {
          finish?.(succeeded)
        }
      }}
    />
  )
}
