/** Shown on first load while the first screen's chunk downloads. */
export default function AppLoading() {
  return (
    <div className="app-loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <p className="app-loading__text">Getting BridgeAccess ready…</p>
    </div>
  )
}
