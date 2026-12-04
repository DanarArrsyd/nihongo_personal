import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyState from '../../../components/feedback/EmptyState'
import Card from '../../../components/ui/Card'

export default function GrammarList({ items }) {
  if (items.length === 0) {
    return (
      <Card>
        <EmptyState
          title="Pola tidak ditemukan"
          description="Coba kata kunci lain atau ganti level."
        />
      </Card>
    )
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            to={`/learn/grammar/${item.id}`}
            viewTransition
            aria-label={`Pelajari ${item.pattern} — ${item.meaning}`}
            className="flex min-h-18 items-center gap-3 px-4 py-3 transition-colors hover:bg-paper/70 active:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:px-5"
          >
            <div className="min-w-0 flex-1">
              <p lang="ja" className="font-japanese truncate text-xl font-semibold text-ink">{item.pattern}</p>
              <p className="mt-0.5 truncate text-sm text-ink">{item.meaning}</p>
              <p className="mt-0.5 truncate text-xs text-ink-muted">{item.structure}</p>
            </div>
            <ChevronRight size={18} className="shrink-0 text-ink-muted" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
