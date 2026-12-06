import { SlidersHorizontal } from 'lucide-react'
import SearchField from './SearchField'

/**
 * Sticky search bar for module lists.
 * Pass `onOpenFilters` to show a "Filter" button; `activeFilterCount` adds a count badge.
 * `children` renders below the search row, for example quick filter chips.
 */
export default function ListToolbar({
  activeFilterCount = 0,
  children = null,
  onOpenFilters,
  onQueryChange,
  placeholder,
  query,
  resultLabel,
  searchLabel,
}) {
  return (
    <div data-sticky-header className="sticky top-0 z-20 border-b border-border/70 bg-paper/92 pt-3 pb-2.5 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <SearchField label={searchLabel} onChange={onQueryChange} placeholder={placeholder} value={query} />
        {onOpenFilters ? (
          <button
            type="button"
            onClick={onOpenFilters}
            aria-label={activeFilterCount > 0 ? `Filter, ${activeFilterCount} aktif` : 'Filter'}
            className="relative inline-flex min-h-12 shrink-0 items-center gap-2 rounded-2xl border border-border bg-surface px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.97]"
          >
            <SlidersHorizontal aria-hidden="true" size={18} />
            <span className="hidden sm:inline">Filter</span>
            {activeFilterCount > 0 ? (
              <span aria-hidden="true" className="grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold text-white">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
        ) : null}
      </div>
      {children ? <div className="mt-2.5">{children}</div> : null}
      {resultLabel ? (
        <p aria-live="polite" className="mt-2 text-xs font-medium text-ink-muted">{resultLabel}</p>
      ) : null}
    </div>
  )
}
