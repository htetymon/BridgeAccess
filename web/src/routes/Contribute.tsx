import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { CheckIcon, InfoIcon, UploadIcon, XIcon } from '../components/Icons'
import { MyPackageList } from '../components/MyPackageCard'
import PackageCard, { PackageCardSkeleton } from '../components/PackageCard'
import SlowLoadNote from '../components/SlowLoadNote'
import PageHeader from '../components/PageHeader'
import Section from '../components/Section'
import StaleNote from '../components/StaleNote'
import { useMyPackages } from '../lib/api/useMyPackages'
import { excludeDownloadedPackages } from '../lib/explore'
import { useSavedPackageList } from '../lib/savedList'
import { useDownloadedPackageIds } from '../lib/useDownloadedPackageIds'
import { useLearntPackageIds } from '../lib/useLearntPackageIds'
import { useOnline } from '../lib/useOnline'

/** How many items each section previews; See All shows the rest. */
const PREVIEW = 3
const COMMUNITY_KEY = 'bridgeaccess.communityPreview'
const COMMUNITY_FILTERS = { excludeMine: true, excludeDownloaded: true }

/**
 * Contribute (screen 9, FR-5.1, FR-5.7, FR-5.8): Create a Package, the device's own packages
 * with their status (Processing, Failed with Retry, or published), and a preview of packages
 * that can still be downloaded. Server data needs a connection; offline, each section says so.
 */
export function Component() {
  const online = useOnline()
  const location = useLocation()
  const navigate = useNavigate()
  const [justCreated, setJustCreated] = useState(Boolean((location.state as { created?: string } | null)?.created))

  useEffect(() => {
    // Show the confirmation once; a refresh or Back should not show it again.
    if (justCreated) navigate(location.pathname, { replace: true, state: null })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const mine = useMyPackages(PREVIEW)
  // Both lists show what loaded last time at once, then refresh (useSavedPackageList reloads
  // the community list by itself when the connection returns).
  const community = useSavedPackageList(COMMUNITY_KEY, COMMUNITY_FILTERS, PREVIEW)
  const downloaded = useDownloadedPackageIds()
  const learnt = useLearntPackageIds()
  const communityItems = community.status === 'ready' ? excludeDownloadedPackages(community.items, downloaded) : []

  // Back online after failing offline: load again without making the learner tap anything.
  const { reload: reloadMine, status: mineStatus, stale: mineStale } = mine
  useEffect(() => {
    if (online && (mineStatus === 'error' || mineStale)) reloadMine()
  }, [online]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <title>Contribute · BridgeAccess</title>
      <PageHeader compact title="Share your learning materials." />

      {/* Still opens offline: the form keeps a draft, and its Create button explains the wait (FR-5.9). */}
      <Link
        to="/contribute/new"
        className="button button--primary button--block"
        aria-describedby={online ? undefined : 'create-offline-note'}
      >
        <UploadIcon /> Create a Package
      </Link>
      {!online && (
        <p id="create-offline-note" className="notice" role="status">
          <InfoIcon size={20} />
          <span>
            You're offline. You can start a package now and it is saved on this device; sending it needs a connection.
          </span>
        </p>
      )}

      {justCreated && (
        <div className="notice notice--success" role="status">
          <CheckIcon size={20} />
          <p>Package submitted. We're building your lesson; it appears below and is ready in about a minute.</p>
          <button type="button" className="notice__close" onClick={() => setJustCreated(false)} aria-label="Dismiss">
            <XIcon size={18} />
          </button>
        </div>
      )}

      {(mine.status === 'loading' || community.status === 'loading') && <SlowLoadNote />}

      <Section title="My Contributions" seeAllTo={mine.items.length > 0 ? '/contribute/mine' : undefined}>
        {mine.status === 'loading' ? (
          <Skeletons count={2} label="Loading your packages" />
        ) : mine.status === 'error' ? (
          <SectionError message={online ? mine.error?.message : OFFLINE} onRetry={online ? mine.reload : undefined} />
        ) : mine.items.length === 0 ? (
          <p className="empty-state">Packages you create will appear here.</p>
        ) : (
          <>
            {mine.stale && <StaleNote online={online} onRetry={mine.reload} />}
            <MyPackageList
              items={mine.items}
              stalled={mine.stalled}
              announcement={mine.announcement}
              onRetry={mine.retry}
              onDelete={mine.remove}
              onCheckAgain={mine.checkAgain}
            />
          </>
        )}
      </Section>

      <Section title="Download Packages" seeAllTo="/explore">
        {community.status === 'loading' ? (
          <Skeletons count={2} label="Loading packages to download" />
        ) : community.status === 'error' ? (
          <SectionError
            message={online ? community.message : 'Connect to the internet to see packages to download.'}
            onRetry={online ? community.retry : undefined}
          />
        ) : communityItems.length === 0 ? (
          <p className="empty-state">No packages to download yet. Check back soon.</p>
        ) : (
          <>
            {community.stale && <StaleNote online={online} />}
            <ul className="package-list" aria-label="Packages to download">
              {communityItems.map((pkg) => (
                <li key={pkg.id}>
                  <PackageCard pkg={pkg} learnt={pkg.isLearnt || learnt.has(pkg.id)} />
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>
    </>
  )
}

const OFFLINE = "You're offline. Your packages will show when you're connected."

function Skeletons({ count, label }: { count: number; label: string }) {
  return (
    <div className="package-list" role="status" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <PackageCardSkeleton key={i} />
      ))}
    </div>
  )
}

function SectionError({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="empty-state section-error" role="alert">
      <p>{message ?? 'Something went wrong. Please try again.'}</p>
      {onRetry && (
        <button type="button" className="button button--secondary button--small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
