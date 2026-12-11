import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { pingServer, resetWarmUpForTests } from './warmUp'

const fetchMock = vi.fn(() => Promise.resolve(new Response('{}')))

beforeEach(() => {
  resetWarmUpForTests()
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('navigator', { onLine: true })
})
afterEach(() => vi.unstubAllGlobals())

describe('server warm-up', () => {
  it('pings the health endpoint without caching', () => {
    pingServer(1_000_000)
    expect(fetchMock).toHaveBeenCalledWith('/api/v1/health', { cache: 'no-store' })
  })

  it('pings at most once a minute', () => {
    pingServer(1_000_000)
    pingServer(1_030_000)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    pingServer(1_060_000)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('does nothing offline', () => {
    vi.stubGlobal('navigator', { onLine: false })
    pingServer(1_000_000)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('ignores a failed ping', async () => {
    fetchMock.mockImplementationOnce(() => Promise.reject(new TypeError('Failed to fetch')))
    expect(() => pingServer(1_000_000)).not.toThrow()
    await Promise.resolve()
  })
})
