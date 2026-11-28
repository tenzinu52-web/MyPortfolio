import { useCallback, useSyncExternalStore } from 'react'

const listeners = new Set()
const isDark = () => document.documentElement.classList.contains('dark')

function setTheme(dark) {
  const root = document.documentElement
  // Cross-fade the whole page instead of snapping between colours.
  root.classList.add('theme-switching')
  root.classList.toggle('dark', dark)
  window.setTimeout(() => root.classList.remove('theme-switching'), 500)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#09090b' : '#f3f3f5')
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  } catch {
    /* storage can be blocked; the choice just won't be remembered */
  }
  listeners.forEach((listener) => listener())
}

/** Light/dark theme, shared by every component that asks. */
export function useTheme() {
  const dark = useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    isDark,
    () => false,
  )
  const toggle = useCallback(() => setTheme(!isDark()), [])
  return { dark, toggle }
}
