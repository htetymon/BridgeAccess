import { useSyncExternalStore } from 'react'

/** A saved choice, or dark on a first visit. */
export type Theme = 'light' | 'dark'

const DEFAULT_THEME: Theme = 'dark'
const STORAGE_KEY = 'bridgeaccess.theme'
const listeners = new Set<() => void>()
let current: Theme | null = null
let watching = false

function readStored(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

function resolve(): Theme {
  return readStored() ?? DEFAULT_THEME
}

function apply(theme: Theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#0f1218' : '#f6f6f3')
}

function emit() {
  for (const listener of listeners) listener()
}

/**
 * Reads the saved theme (dark if none) and applies it. The inline script in index.html does
 * the same before the first paint, so there is no flash; this keeps the in-memory state in
 * sync, including when another tab changes the choice.
 */
export function initTheme() {
  current = resolve()
  apply(current)
  if (watching) return
  watching = true

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return
    current = resolve()
    apply(current)
    emit()
  })
}

export function getTheme(): Theme {
  if (current === null) initTheme()
  return current ?? DEFAULT_THEME
}

export function setTheme(theme: Theme) {
  current = theme
  apply(theme)
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Storage blocked: the choice lasts for this session only.
  }
  emit()
}

export function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark')
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => DEFAULT_THEME)
}

function subscribe(onChange: () => void) {
  if (current === null) initTheme()
  listeners.add(onChange)
  return () => listeners.delete(onChange)
}
