import { Check, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatAnswer } from '../services/mistakeBook'

const dateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' })

/** One item from the mistake book: what it is, how often it went wrong, and the last wrong answer. */
export default function MistakeRow({ entry, onDismiss }) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center">
      <Link
        to={entry.href}
        viewTransition
        className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span lang="ja" className="font-japanese grid min-w-14 shrink-0 place-items-center rounded-xl bg-paper-deep px-2 py-2 text-2xl font-semibold text-ink">
          {entry.primary}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-ink">
            {entry.meaning}
            <span className="ml-2 text-xs font-semibold text-ink-muted">{entry.moduleLabel}</span>
          </span>
          {entry.secondary ? <span lang="ja" className="font-japanese block truncate text-sm text-ink-muted">{entry.secondary}</span> : null}
          <span className="mt-1 block text-sm text-ink-muted">
            <strong className="font-semibold text-accent">Salah {entry.wrongCount}×</strong>
            {' · '}Jawabanmu: <span lang="ja">{formatAnswer(entry.lastWrong.userAnswer)}</span>
            {' · '}Benar: <span lang="ja" className="font-semibold text-ink">{formatAnswer(entry.lastWrong.correctAnswer)}</span>
          </span>
          <span className="mt-0.5 block text-xs text-ink-muted">
            Terakhir salah {dateFormatter.format(new Date(entry.lastWrongAt))}
            {entry.correctStreak > 0 ? ` · sudah benar ${entry.correctStreak}× setelahnya` : ''}
          </span>
        </span>
        <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-ink-muted" />
      </Link>
      <button
        type="button"
        onClick={() => onDismiss(entry.key)}
        aria-label={`Tandai ${entry.primary} sudah paham`}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-sm font-semibold text-ink-muted transition-colors hover:bg-paper-deep hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Check aria-hidden="true" size={16} /> Sudah paham
      </button>
    </li>
  )
}
