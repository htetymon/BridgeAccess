/** Above a list saved on an earlier visit, shown because the fresh one could not load. */
export default function StaleNote({ online, onRetry }: { online: boolean; onRetry?: () => void }) {
  return (
    <p className="section__note">
      {online ? "Couldn't refresh. Showing what loaded on your last visit." : "You're offline. Showing what loaded on your last visit."}
      {online && onRetry && (
        <>
          {' '}
          <button type="button" className="link-button" onClick={onRetry}>
            Try again
          </button>
        </>
      )}
    </p>
  )
}
