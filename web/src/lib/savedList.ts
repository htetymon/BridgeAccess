import { useEffect } from 'react'
import type { ListPackagesParams, PackageSummary } from './api/packages'
import { usePackageList } from './api/usePackageList'
import { useOnline } from './useOnline'

/**
 * Lists kept on the device between visits, so a screen can show the last list at once while
 * the fresh one loads. That matters most when the server is waking up from sleep, which can
 * take most of a minute, and offline. Stored in localStorage: these are small previews.
 */

export function readSavedList<T>(key: string): T[] | null {
  try {
    const raw = localStorage.getItem(key)
    const items: unknown = raw ? JSON.parse(raw) : null
    return Array.isArray(items) ? (items as T[]) : null
  } catch {
    return null // storage blocked (private mode) or corrupted: just no saved list
  }
}

export function saveList<T>(key: string, items: readonly T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items))
  } catch {
    // Storage full or blocked: the list simply will not be shown before it loads.
  }
}

export type SavedPackageList =
  | { status: 'loading' }
  /** `stale`: the saved list from an earlier visit, shown because this load failed or is offline. */
  | { status: 'ready'; items: PackageSummary[]; stale: boolean }
  | { status: 'error'; message: string; retry: () => void }

/**
 * The first page of GET /packages for a preview section, backed by the last list that loaded.
 * While loading online, the saved list shows without a "last visit" note (fresh results are on
 * the way); after a failure or offline, it shows with `stale` set. Loads again when the
 * connection returns after a failure.
 */
export function useSavedPackageList(
  storageKey: string,
  filters: Omit<ListPackagesParams, 'limit' | 'cursor'>,
  size: number,
): SavedPackageList {
  const list = usePackageList(filters, size)
  const online = useOnline()
  const { status, items, retry } = list

  useEffect(() => {
    if (status === 'ready') saveList(storageKey, items)
  }, [storageKey, status, items])

  useEffect(() => {
    if (online && status === 'error') retry()
  }, [online]) // eslint-disable-line react-hooks/exhaustive-deps

  if (status === 'ready' || status === 'loadingMore') return { status: 'ready', items, stale: false }
  const saved = readSavedList<PackageSummary>(storageKey)
  if (saved && (status === 'error' || !online)) return { status: 'ready', items: saved, stale: true }
  if (status === 'loading') return saved ? { status: 'ready', items: saved, stale: false } : { status: 'loading' }
  return { status: 'error', message: list.error?.message ?? 'Something went wrong.', retry }
}
