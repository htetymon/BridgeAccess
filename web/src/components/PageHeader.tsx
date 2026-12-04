import { useLocation, useNavigate } from 'react-router'
import Brand from './Brand'
import { ChevronLeftIcon } from './Icons'
import ThemeToggle from './ThemeToggle'

type Props = {
  title: string
  subtitle?: string
  /** Show a back button. `fallback` is used when the screen was opened directly (no history). */
  back?: { fallback: string }
  /** Render the title as a short, Home-style sentence instead of a large bold heading. */
  compact?: boolean
}

export default function PageHeader({ title, subtitle, back, compact }: Props) {
  const navigate = useNavigate()
  const location = useLocation()

  function goBack() {
    // 'default' is the key of the first entry in this tab, e.g. a deep link or refresh.
    if (location.key === 'default') navigate(back!.fallback, { replace: true })
    else navigate(-1)
  }

  return (
    <header className={compact ? 'page-header page-header--compact' : 'page-header'}>
      <div className="page-header__top">
        {back && (
          <button type="button" className="icon-button" onClick={goBack} aria-label="Back">
            <ChevronLeftIcon />
          </button>
        )}
        <Brand />
        <ThemeToggle />
      </div>
      <h1>{title}</h1>
      {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
    </header>
  )
}
