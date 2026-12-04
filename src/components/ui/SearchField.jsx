import { Search, X } from 'lucide-react'
import { useId } from 'react'

/**
 * Search input with a visible icon, a screen-reader label, and a clear button.
 */
export default function SearchField({ label, onChange, placeholder, value }) {
  const id = useId()

  return (
    <div className="relative min-w-0 flex-1">
      <label htmlFor={id} className="sr-only">{label}</label>
      <Search aria-hidden="true" size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="min-h-12 w-full rounded-2xl border border-border bg-surface py-3 pr-11 pl-11 text-base text-ink outline-none transition-colors placeholder:text-ink-muted/70 focus:border-accent focus:ring-2 focus:ring-accent-soft [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          aria-label="Hapus pencarian"
          onClick={() => onChange('')}
          className="absolute top-1/2 right-1 grid size-10 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:bg-paper-deep hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <X aria-hidden="true" size={17} />
        </button>
      ) : null}
    </div>
  )
}
