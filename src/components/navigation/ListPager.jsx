import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getPageWindow } from '../../utils/pagination'

const pageButton =
  'grid min-h-11 min-w-11 place-items-center rounded-xl px-2 text-sm font-semibold tabular-nums transition-[background-color,color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const stepButton =
  'inline-flex min-h-11 items-center gap-1 rounded-xl border border-border bg-surface px-3 text-sm font-semibold text-ink transition-colors hover:bg-paper-deep disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** Page controls for long lists: previous, page numbers, next, and the visible range. */
export default function ListPager({ end, label, onChange, page, pageCount, pageLabel = 'Halaman', start, summary, total, unit }) {
  if (pageCount <= 1) return null

  return (
    <nav aria-label={label} className="mt-4 flex flex-col items-center gap-2">
      <div className="flex w-full items-center justify-between gap-2 sm:justify-center">
        <button type="button" className={stepButton} disabled={page === 1} onClick={() => onChange(page - 1)}>
          <ChevronLeft aria-hidden="true" size={17} /> <span>Sebelumnya</span>
        </button>
        <ol className="hidden items-center gap-1 sm:flex">
          {getPageWindow(page, pageCount).map((entry, index) => (
            entry === 'gap' ? (
              <li key={`gap-${index}`} aria-hidden="true" className="px-1 text-ink-muted">…</li>
            ) : (
              <li key={entry}>
                <button
                  type="button"
                  aria-label={`${pageLabel} ${entry}`}
                  aria-current={entry === page ? 'page' : undefined}
                  onClick={() => onChange(entry)}
                  className={`${pageButton} ${entry === page ? 'bg-ink text-white' : 'text-ink-muted hover:bg-paper-deep hover:text-ink'}`}
                >
                  {entry}
                </button>
              </li>
            )
          ))}
        </ol>
        <p className="text-sm font-semibold text-ink tabular-nums sm:hidden">{page} / {pageCount}</p>
        <button type="button" className={stepButton} disabled={page === pageCount} onClick={() => onChange(page + 1)}>
          <span>Berikutnya</span> <ChevronRight aria-hidden="true" size={17} />
        </button>
      </div>
      <p className="text-xs text-ink-muted" aria-live="polite">
        {summary ?? `Halaman ${page} dari ${pageCount} · ${unit} ${start}–${end} dari ${total}`}
      </p>
    </nav>
  )
}
