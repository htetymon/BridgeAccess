import { downloadedPackageIds } from './localLibrary'
import { useLiveQuery } from './useLiveQuery'

const NONE: ReadonlySet<string> = new Set()

/** Package ids fully downloaded on this device, kept live so Explore removes a card as soon as its download finishes. */
export function useDownloadedPackageIds(): ReadonlySet<string> {
  const result = useLiveQuery(downloadedPackageIds)
  return result.status === 'ready' ? result.value : NONE
}
