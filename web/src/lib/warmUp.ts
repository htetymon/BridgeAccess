import { API_BASE } from './api/client'

/**
 * Wakes the server early. The backend host puts the service to sleep after a while without
 * requests, and starting it again takes up to about a minute. A cheap GET /health as soon as
 * the app opens (and when it comes back after a long time in the background, or back online)
 * starts that wake-up while the learner is still on the first screen, so the lists they open
 * next answer sooner. The answer is ignored; a failure changes nothing.
 */

/** Hidden at least this long before coming back counts as "reopened": the server may be asleep. */
const LONG_ABSENCE_MS = 10 * 60_000
/** Never ping more often than this. */
const MIN_GAP_MS = 60_000

let lastPing = 0
let hiddenAt: number | null = null

export function pingServer(now = Date.now()) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return
  if (now - lastPing < MIN_GAP_MS) return
  lastPing = now
  fetch(`${API_BASE}/health`, { cache: 'no-store' }).catch(() => {})
}

export function startServerWarmUp() {
  pingServer()
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      hiddenAt = Date.now()
    } else if (hiddenAt !== null) {
      if (Date.now() - hiddenAt >= LONG_ABSENCE_MS) pingServer()
      hiddenAt = null
    }
  })
  window.addEventListener('online', () => pingServer())
}

export function resetWarmUpForTests() {
  lastPing = 0
  hiddenAt = null
}
