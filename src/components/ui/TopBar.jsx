import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

const backClassName =
  'grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:bg-paper-deep'

/**
 * Compact sticky page header. Pass `backTo` for a link or `onBack` for a handler.
 * `action` renders on the right, for example a search or settings button.
 * Use `titleAs="p"` when the page already has its own `h1`.
 */
export default function TopBar({
  action = null,
  backLabel = 'Kembali',
  backTo,
  onBack,
  subtitle,
  title,
  titleAs: Title = 'h1',
}) {
  let backControl = null

  if (backTo) {
    backControl = (
      <Link to={backTo} aria-label={backLabel} className={backClassName}>
        <ChevronLeft aria-hidden="true" size={22} />
      </Link>
    )
  } else if (onBack) {
    backControl = (
      <button type="button" aria-label={backLabel} onClick={onBack} className={backClassName}>
        <ChevronLeft aria-hidden="true" size={22} />
      </button>
    )
  }

  return (
    <header data-sticky-header className="pt-safe sticky top-0 z-30 border-b border-border/70 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-14 max-w-3xl items-center gap-1 px-2 sm:px-4">
        {backControl ?? <span aria-hidden="true" className="w-2" />}
        <div className="min-w-0 flex-1 px-1">
          <Title className="truncate text-base font-semibold text-ink">{title}</Title>
          {subtitle ? <p className="truncate text-xs text-ink-muted">{subtitle}</p> : null}
        </div>
        {action ? <div className="flex shrink-0 items-center gap-1">{action}</div> : null}
      </div>
    </header>
  )
}
