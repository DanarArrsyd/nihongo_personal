import { RATING_OPTIONS } from './ratingOptions.js'

export default function RatingControls({ disabled = false, onRate }) {
  return (
    <section aria-labelledby="flashcard-rating-heading" className="flashcard-rating-controls">
      <h2 id="flashcard-rating-heading" className="sr-only">Nilai ingatan Anda</h2>
      <div className="flashcard-rating-grid">
        {RATING_OPTIONS.map((option) => {
          const Icon = option.icon

          return (
            <button
              key={option.value}
              type="button"
              aria-label={`${option.label}, tombol ${option.shortcut}`}
              disabled={disabled}
              onClick={() => onRate?.(option.value)}
              className="flashcard-rating-button min-h-13 rounded-2xl border border-border bg-surface px-2 py-2 text-ink transition-[background-color,border-color,transform] duration-150 active:scale-[0.96] hover:border-ink-muted hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-left"
            >
              <span className="flex flex-col items-center gap-1 text-sm font-semibold text-ink sm:flex-row sm:justify-between sm:gap-2">
                <span className="inline-flex flex-col items-center gap-1 text-ink sm:flex-row sm:gap-2">
                  <Icon aria-hidden="true" className={option.iconClass} size={17} />
                  {option.label}
                </span>
                <kbd className="hidden rounded border border-border bg-paper-deep px-1.5 py-0.5 text-xs text-ink-muted sm:inline">
                  {option.shortcut}
                </kbd>
              </span>
              <span className="mt-1 hidden text-xs text-ink-muted sm:block">{option.description}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
