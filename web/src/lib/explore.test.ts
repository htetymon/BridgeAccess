import { describe, expect, it } from 'vitest'
import type { PackageSummary } from './api/packages'
import {
  activeFilterCount,
  DEFAULT_SORT,
  excludeDownloadedPackages,
  noResultsMessage,
  readView,
  searchTerm,
  toListParams,
  writeView,
} from './explore'

describe('readView / writeView', () => {
  it('round-trips a full view', () => {
    const view = {
      q: 'solar power',
      subject: 'Science' as const,
      resourceType: 'video' as const,
      packageType: 'with_visual' as const,
      sort: 'title_asc' as const,
      learnt: 'learnt' as const,
    }
    expect(readView(writeView(view))).toEqual(view)
    expect(writeView(view).toString()).toBe(
      'q=solar+power&subject=Science&resourceType=video&packageType=with_visual&sort=title_asc&learnt=learnt',
    )
  })

  it('leaves the default sort and empty values out of the URL', () => {
    expect(writeView({ q: '  ', sort: DEFAULT_SORT }).toString()).toBe('')
  })

  it('ignores values the server would reject', () => {
    expect(readView(new URLSearchParams('subject=Cooking&resourceType=audio&packageType=x&sort=popular&learnt=maybe'))).toEqual({
      q: '',
      subject: undefined,
      resourceType: undefined,
      packageType: undefined,
      sort: DEFAULT_SORT,
      learnt: undefined,
    })
  })

  it('caps an over-long search from a hand-edited link', () => {
    expect(readView(new URLSearchParams(`q=${'a'.repeat(150)}`)).q).toHaveLength(100)
  })
})

describe('searchTerm', () => {
  it('sends nothing under 2 characters', () => {
    expect(searchTerm('')).toBeUndefined()
    expect(searchTerm(' a ')).toBeUndefined()
    expect(searchTerm('ab')).toBe('ab')
  })

  it('tidies spaces', () => {
    expect(searchTerm('  water   cycle ')).toBe('water cycle')
  })
})

describe('toListParams', () => {
  it('maps the view to GET /packages filters and hides downloaded packages', () => {
    expect(toListParams({ q: 'x', subject: 'Health', sort: 'title_asc', learnt: 'not_learnt' })).toEqual({
      q: undefined,
      subject: 'Health',
      resourceType: undefined,
      packageType: undefined,
      sort: 'title_asc',
      learnt: 'not_learnt',
      excludeDownloaded: true,
    })
  })
})

describe('excludeDownloadedPackages', () => {
  const pkg = (id: string, isDownloaded = false): PackageSummary => ({
    id,
    title: id,
    subject: 'Science',
    resourceType: 'text',
    packageType: 'text_only',
    sizeBytes: 1,
    publishedAt: '2026-11-08T10:15:00Z',
    isDownloaded,
    isOwn: false,
    isLearnt: false,
  })

  it('drops packages the server or this device marks as downloaded', () => {
    const items = [pkg('keep'), pkg('server-downloaded', true), pkg('local-downloaded')]
    expect(excludeDownloadedPackages(items, new Set(['local-downloaded'])).map((p) => p.id)).toEqual(['keep'])
  })
})

describe('messages', () => {
  it('counts active filters, not the search or sort', () => {
    expect(
      activeFilterCount({ q: 'water', subject: 'Science', packageType: 'text_only', sort: 'title_asc', learnt: 'learnt' }),
    ).toBe(3)
  })

  it('says what found nothing', () => {
    expect(noResultsMessage({ q: 'water', subject: 'Science', sort: DEFAULT_SORT })).toBe(
      'No packages match “water” with these filters.',
    )
    expect(noResultsMessage({ q: 'water', sort: DEFAULT_SORT })).toBe('No packages match “water”.')
    expect(noResultsMessage({ q: '', resourceType: 'video', sort: DEFAULT_SORT })).toBe(
      'No packages match these filters.',
    )
    expect(noResultsMessage({ q: 'w', sort: DEFAULT_SORT })).toMatch(/No packages yet/)
  })
})
