import { Compass, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { primaryNavigation, secondaryNavigation } from '../../config/navigation'
import useOnboarding from '../../features/onboarding/useOnboarding'
import Brand from './Brand'
import NavigationLinks, { railTooltipClassName } from './NavigationLinks'

const iconButtonClassName =
  'group relative flex min-h-11 items-center gap-3 rounded-xl py-2.5 text-sm font-semibold text-ink-muted transition-colors hover:bg-paper-deep hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function GroupLabel({ children, compact }) {
  if (compact) return <span aria-hidden="true" className="mx-3 block h-px bg-border" />
  return (
    <div className="flex items-center gap-3 px-3.5">
      <span className="text-[0.62rem] font-bold tracking-[0.18em] text-ink-muted uppercase">{children}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

/** Desktop navigation: full width with labels, or a narrow icon rail with tooltips. */
export default function Sidebar({ dueReviewCount = 0, mode = 'expanded', onToggle }) {
  const { startTour } = useOnboarding()
  const compact = mode === 'rail'
  const ToggleIcon = compact ? PanelLeftOpen : PanelLeftClose
  const toggleLabel = compact ? 'Lebarkan menu' : 'Ciutkan menu'

  return (
    <aside
      data-mode={mode}
      className={`app-sidebar fixed inset-y-0 left-0 z-20 hidden flex-col overscroll-contain border-r border-border bg-surface py-6 lg:flex ${
        compact ? 'w-20 overflow-visible px-3' : 'w-72 overflow-y-auto px-5'
      }`}
    >
      <div className={compact ? 'flex justify-center' : undefined}>
        <Brand compact={compact} />
      </div>
      <div className={`space-y-3 ${compact ? 'mt-6' : 'mt-9'}`}>
        <GroupLabel compact={compact}>Belajar harian</GroupLabel>
        <NavigationLinks compact={compact} items={primaryNavigation} label="Navigasi utama" dueReviewCount={dueReviewCount} />
      </div>
      <div className={`space-y-3 ${compact ? 'mt-5' : 'mt-7'}`}>
        <GroupLabel compact={compact}>Referensi</GroupLabel>
        <NavigationLinks compact={compact} items={secondaryNavigation} label="Navigasi lainnya" />
        <button
          type="button"
          onClick={startTour}
          className={`${iconButtonClassName} w-full ${compact ? 'justify-center px-0' : 'px-3.5'}`}
        >
          <Compass aria-hidden="true" size={18} strokeWidth={1.8} />
          <span className={compact ? railTooltipClassName : undefined}>Ulangi panduan</span>
        </button>
      </div>
      <div className="mt-auto space-y-4 pt-5">
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={!compact}
            aria-keyshortcuts="["
            className={`${iconButtonClassName} w-full ${compact ? 'justify-center px-0' : 'px-3.5'}`}
          >
            <ToggleIcon aria-hidden="true" size={18} strokeWidth={1.8} />
            <span className={compact ? railTooltipClassName : undefined}>{toggleLabel}</span>
            {compact ? null : <kbd aria-hidden="true" className="ml-auto rounded border border-border px-1.5 text-[0.68rem] font-semibold">[</kbd>}
          </button>
        ) : null}
        {compact ? null : (
          <div className="flex items-end justify-between border-t border-border pt-5">
            <div>
              <p className="font-japanese text-sm font-medium text-ink">毎日、少しずつ。</p>
              <p className="mt-1 text-xs text-ink-muted">Sedikit demi sedikit, setiap hari.</p>
            </div>
            <span className="study-seal" aria-hidden="true">学習</span>
          </div>
        )}
      </div>
    </aside>
  )
}
