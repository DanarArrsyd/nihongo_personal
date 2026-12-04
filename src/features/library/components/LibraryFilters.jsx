import { Star } from 'lucide-react'

import { libraryCategories } from '../services/libraryCatalog'

const chipClassName =
  'inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** Category and favorite chips, scrollable sideways on narrow screens. */
export default function LibraryFilters({ filters, onChange }) {
  return (
    <div role="group" aria-label="Filter pustaka" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none]">
      {libraryCategories.map((category) => (
        <button
          key={category.id}
          type="button"
          aria-pressed={filters.category === category.id}
          onClick={() => onChange('category', category.id)}
          className={`${chipClassName} ${
            filters.category === category.id
              ? 'border-ink bg-ink text-white'
              : 'border-border bg-surface text-ink-muted hover:text-ink'
          }`}
        >
          {category.label}
        </button>
      ))}
      <span aria-hidden="true" className="my-2 w-px shrink-0 bg-border" />
      <button
        type="button"
        aria-pressed={filters.favoritesOnly}
        onClick={() => onChange('favoritesOnly', !filters.favoritesOnly)}
        className={`${chipClassName} ${
          filters.favoritesOnly
            ? 'border-gold bg-[#F8EEDC] text-[#7B5528]'
            : 'border-border bg-surface text-ink-muted hover:text-ink'
        }`}
      >
        <Star size={15} fill={filters.favoritesOnly ? 'currentColor' : 'none'} aria-hidden="true" /> Favorit saja
      </button>
    </div>
  )
}
