'use client'

import { useSyncExternalStore } from 'react'
import { themeColors } from '@/lib/workspace/theme'
import { Segmented } from './controls'

/*
 * Тема: как в системе, светлая или тёмная. Выбор хранится в localStorage и ставится
 * на <html data-theme> до отрисовки скриптом из app/layout.tsx (themeScript).
 */

type Theme = 'system' | 'light' | 'dark'
const storageKey = 'bogda-theme'
const listeners = new Set<() => void>()

export const themeScript = `try{
  var t=localStorage.getItem('${storageKey}');
  if(t==='light'||t==='dark'){
    document.documentElement.dataset.theme=t;
    var m=document.createElement('meta');
    m.name='theme-color';
    m.content=${JSON.stringify(themeColors)}[t];
    m.setAttribute('data-bogda-theme-color','');
    document.head.prepend(m);
  }
}catch(e){}`

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey) {
      applyTheme(readTheme())
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function readTheme(): Theme {
  try {
    const value = localStorage.getItem(storageKey)
    return value === 'light' || value === 'dark' ? value : 'system'
  } catch {
    return 'system'
  }
}

function applyTheme(theme: Theme) {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme

  // Первая запись действует и при поздней вставке системных метаданных Next.
  const override = document.head.querySelector<HTMLMetaElement>('meta[data-bogda-theme-color]')
  for (const meta of document.head.querySelectorAll<HTMLMetaElement>(
    'meta[name="theme-color"][media]',
  )) {
    const scheme = theme === 'system' ? (meta.media.includes('dark') ? 'dark' : 'light') : theme
    meta.content = themeColors[scheme]
  }
  if (theme === 'system') {
    override?.remove()
    return
  }

  const meta = override ?? document.createElement('meta')
  meta.name = 'theme-color'
  meta.content = themeColors[theme]
  meta.setAttribute('data-bogda-theme-color', '')
  if (!override) document.head.prepend(meta)
}

function setTheme(theme: Theme) {
  try {
    if (theme === 'system') localStorage.removeItem(storageKey)
    else localStorage.setItem(storageKey, theme)
  } catch {
    // Без localStorage тема действует до перезагрузки.
  }
  applyTheme(theme)
  listeners.forEach((listener) => listener())
}

const themes = [
  ['system', 'Как в системе'],
  ['light', 'Светлая'],
  ['dark', 'Тёмная'],
] as const

export function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => 'system' as const)
  return (
    <Segmented label="Тема" value={theme} options={themes} onChange={setTheme} glass="accent" />
  )
}
