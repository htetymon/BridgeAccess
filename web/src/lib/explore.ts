import type {
  LearntFilter,
  ListPackagesParams,
  PackageSummary,
  PackageType,
  ResourceType,
  Sort,
  Subject,
} from './api/packages'

/**
 * Explore's search, filters and sort (FR-4.1, FR-4.2), kept in the URL query string so Back,
 * refresh and a shared link all bring the same view back. Values are checked on the way in:
 * a hand-edited or outdated link cannot send the server a value it would reject.
 */

export const SUBJECTS: readonly Subject[] = ['Science', 'Health', 'Math', 'Technology', 'Language', 'History', 'Other']
export const RESOURCE_TYPES: readonly { value: ResourceType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'video', label: 'Video' },
]
export const PACKAGE_TYPES: readonly { value: PackageType; label: string }[] = [
  { value: 'text_only', label: 'Text only' },
  { value: 'with_visual', label: 'With visual' },
]
export const SORTS: readonly { value: Sort; label: string }[] = [
  { value: 'latest_published', label: 'Latest published' },
  { value: 'title_asc', label: 'Title A–Z' },
]
export const DEFAULT_SORT: Sort = 'latest_published'

export const LEARNT_FILTERS: readonly { value: LearntFilter; label: string }[] = [
  { value: 'learnt', label: 'Learnt' },
  { value: 'not_learnt', label: 'Not learnt' },
]

/** Server rules for `q`. */
export const MIN_QUERY = 2
export const MAX_QUERY = 100

export type ExploreView = {
  q: string
  subject?: Subject
  resourceType?: ResourceType
  packageType?: PackageType
  sort: Sort
  /** Undefined means every package, learnt or not. */
  learnt?: LearntFilter
}

export function readView(params: URLSearchParams): ExploreView {
  const subject = params.get('subject')
  const resourceType = params.get('resourceType')
  const packageType = params.get('packageType')
  const sort = params.get('sort')
  const learnt = params.get('learnt')
  return {
    q: (params.get('q') ?? '').slice(0, MAX_QUERY),
    subject: SUBJECTS.includes(subject as Subject) ? (subject as Subject) : undefined,
    resourceType: RESOURCE_TYPES.some((t) => t.value === resourceType) ? (resourceType as ResourceType) : undefined,
    packageType: PACKAGE_TYPES.some((t) => t.value === packageType) ? (packageType as PackageType) : undefined,
    sort: SORTS.some((s) => s.value === sort) ? (sort as Sort) : DEFAULT_SORT,
    learnt: LEARNT_FILTERS.some((f) => f.value === learnt) ? (learnt as LearntFilter) : undefined,
  }
}

/** The URL for a view; empty values are left out, so the plain catalogue is just /explore. */
export function writeView(view: ExploreView): URLSearchParams {
  const params = new URLSearchParams()
  if (view.q.trim()) params.set('q', view.q.trim())
  if (view.subject) params.set('subject', view.subject)
  if (view.resourceType) params.set('resourceType', view.resourceType)
  if (view.packageType) params.set('packageType', view.packageType)
  if (view.sort !== DEFAULT_SORT) params.set('sort', view.sort)
  if (view.learnt) params.set('learnt', view.learnt)
  return params
}

/**
 * The search term to send, or undefined. Fewer than 2 characters is not sent at all (the
 * server would refuse it), so typing the first letter does not empty the list.
 */
export function searchTerm(q: string): string | undefined {
  const term = q.trim().replace(/\s+/g, ' ')
  return term.length >= MIN_QUERY ? term.slice(0, MAX_QUERY) : undefined
}

/** GET /packages filters for a view. Explore never lists packages already downloaded. */
export function toListParams(view: ExploreView): Omit<ListPackagesParams, 'limit' | 'cursor'> {
  return {
    q: searchTerm(view.q),
    subject: view.subject,
    resourceType: view.resourceType,
    packageType: view.packageType,
    sort: view.sort,
    learnt: view.learnt,
    excludeDownloaded: true,
  }
}

/**
 * Explore shows only packages that are not on this device yet. Checks the server's record and
 * this device's store, so a download is hidden immediately even before its server sync.
 */
export function excludeDownloadedPackages(
  items: readonly PackageSummary[],
  downloadedIds: ReadonlySet<string>,
): PackageSummary[] {
  return items.filter((pkg) => !pkg.isDownloaded && !downloadedIds.has(pkg.id))
}

export function activeFilterCount(view: ExploreView): number {
  return [view.subject, view.resourceType, view.packageType, view.learnt].filter(Boolean).length
}

/** The empty-result message: says what was searched, so the next step is obvious. */
export function noResultsMessage(view: ExploreView): string {
  const term = searchTerm(view.q)
  const filtered = activeFilterCount(view) > 0
  if (term && filtered) return `No packages match “${term}” with these filters.`
  if (term) return `No packages match “${term}”.`
  if (filtered) return 'No packages match these filters.'
  return 'No packages yet. Check back soon, or contribute the first one.'
}
