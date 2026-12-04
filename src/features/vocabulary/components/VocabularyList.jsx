import { ChevronRight, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LEARNING_STATUS_LABELS } from '../../../config/learningStatus'

const statusDotClasses = {
  new: 'border border-ink-muted/50 bg-transparent',
  learning: 'bg-gold',
  familiar: 'bg-blue-muted',
  mastered: 'bg-matcha',
}

export default function VocabularyList({ getStatus, isFavorite, items }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
      {items.map((item) => {
        const status = getStatus(item.id)

        return (
          <li key={item.id}>
            <Link
              to={`/learn/vocabulary/${item.id}`}
              viewTransition
              aria-label={`Pelajari ${item.word}`}
              className="flex min-h-18 items-center gap-3 px-4 py-3 transition-colors hover:bg-paper/70 active:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
            >
              <div className="min-w-0 flex-1">
                <p className="flex min-w-0 items-baseline gap-2">
                  <span lang="ja" className="font-japanese truncate text-xl font-semibold text-ink">{item.word}</span>
                  <span lang="ja" className="font-japanese truncate text-sm text-ink-muted">{item.reading}</span>
                  {isFavorite(item.id) ? <Heart size={13} className="shrink-0 self-center fill-accent text-accent" aria-label="Favorit" /> : null}
                </p>
                <p className="mt-0.5 truncate text-sm text-ink">{item.meaning}</p>
              </div>
              <span className="flex shrink-0 items-center gap-1.5 text-xs text-ink-muted">
                <span aria-hidden="true" className={`size-2 rounded-full ${statusDotClasses[status]}`} />
                {LEARNING_STATUS_LABELS[status]}
              </span>
              <ChevronRight size={18} className="shrink-0 text-ink-muted" aria-hidden="true" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
