import type { PackageSummary } from './api/packages'
import { readSavedList, saveList, useSavedPackageList, type SavedPackageList } from './savedList'

/**
 * Home's Explore preview (FR-2.4, FR-2.6): the newest published packages from GET /packages.
 * The last list that loaded is kept on the device, so Home shows it at once (and offline, where
 * its Download buttons wait for a connection). It loads again when the connection returns.
 */

export const PREVIEW_SIZE = 3
const STORAGE_KEY = 'bridgeaccess.explorePreview'

export type ExplorePreview = SavedPackageList

export function readSavedPreview(): PackageSummary[] | null {
  return readSavedList<PackageSummary>(STORAGE_KEY)
}

export function savePreview(items: PackageSummary[]) {
  saveList(STORAGE_KEY, items)
}

const FILTERS = { excludeDownloaded: true }

export function useExplorePreview(): ExplorePreview {
  return useSavedPackageList(STORAGE_KEY, FILTERS, PREVIEW_SIZE)
}
