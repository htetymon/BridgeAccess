import { BookIcon } from './Icons'

/** The BridgeAccess logo and wordmark, shown at the top of Home and every PageHeader screen. */
export default function Brand() {
  return (
    <div className="brand">
      <BookIcon filled size={28} />
      <span>
        Bridge<span className="brand__accent">Access</span>
      </span>
    </div>
  )
}
