import { useEffect, useState } from 'react'
import { useOnline } from '../lib/useOnline'

/** Wait this long before saying anything: a quick answer should never show the note. */
const FIRST_NOTE_MS = 4000
/** After this long, say it is nearly done, so the learner knows it is still moving. */
const SECOND_NOTE_MS = 25000

/**
 * A friendly note under a list that is loading from the server.
 *
 * The server is kept awake (see .github/workflows/keep-server-awake.yml), but if it has fallen
 * asleep anyway, the first request can take up to about a minute. Without a note, the grey
 * loading boxes look stuck. Shown only after a few seconds, and only when online (offline,
 * the screen shows its own message instead).
 */
export default function SlowLoadNote() {
  const online = useOnline()
  const [stage, setStage] = useState<0 | 1 | 2>(0)

  useEffect(() => {
    const first = setTimeout(() => setStage(1), FIRST_NOTE_MS)
    const second = setTimeout(() => setStage(2), SECOND_NOTE_MS)
    return () => {
      clearTimeout(first)
      clearTimeout(second)
    }
  }, [])

  if (stage === 0 || !online) return null
  return (
    <p className="section__note slow-load-note" role="status">
      <span className="spinner spinner--tiny" aria-hidden="true" />
      <span>
        {stage === 1
          ? 'Our server is waking up. This can take up to a minute. Thanks for waiting!'
          : 'Almost there. Your downloaded lessons already work, even offline.'}
      </span>
    </p>
  )
}
