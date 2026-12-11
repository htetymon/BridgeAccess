import { learntPackageIds } from './localLibrary'
import { useLiveQuery } from './useLiveQuery'

const NONE: ReadonlySet<string> = new Set()

/** Package ids this device marks as Learnt, kept live so a finished quiz updates cards at once. */
export function useLearntPackageIds(): ReadonlySet<string> {
  const result = useLiveQuery(learntPackageIds)
  return result.status === 'ready' ? result.value : NONE
}
