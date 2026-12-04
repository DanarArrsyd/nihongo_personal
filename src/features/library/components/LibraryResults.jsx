import { ChevronRight, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

import { getFavoriteKey } from '../services/libraryCatalog'

const categoryLabels = {
  grammar: 'Tata bahasa',
  kanji: 'Kanji',
  vocabulary: 'Kosakata',
}

function LibraryResult({ favoriteKeys, item, onToggleFavorite }) {
  const favorite = favoriteKeys.has(getFavoriteKey(item.category, item.id))

  return (
    <article className="flex min-w-0 items-center gap-2 border-b border-border pr-2 last:border-b-0">
      <Link
        to={item.href}
        viewTransition
        className="flex min-h-18 min-w-0 flex-1 items-center gap-3 py-3 pl-4 transition-colors hover:bg-paper/70 active:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
      >
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-baseline gap-2">
            <h2 className={`font-japanese truncate font-semibold text-ink ${item.category === 'kanji' ? 'text-2xl' : 'text-xl'}`}>
              {item.japanese}
            </h2>
            {item.reading ? <p className="font-japanese truncate text-sm text-ink-muted">{item.reading}</p> : null}
          </div>
          <p className="mt-0.5 truncate text-sm text-ink">{item.meaning}</p>
          <p className="mt-0.5 truncate text-xs text-ink-muted">
            {categoryLabels[item.category]}{item.meta ? ` · ${item.meta}` : ''}
          </p>
        </div>
        <ChevronRight size={18} className="shrink-0 text-ink-muted" aria-hidden="true" />
      </Link>

      <button
        type="button"
        aria-label={`${favorite ? 'Hapus' : 'Tambahkan'} ${item.japanese} ${favorite ? 'dari' : 'ke'} favorit`}
        aria-pressed={favorite}
        onClick={() => onToggleFavorite(item.category, item.id)}
        className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          favorite ? 'bg-[#F8EEDC] text-[#8A602E]' : 'text-ink-muted hover:text-[#8A602E]'
        }`}
      >
        <Star size={18} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
    </article>
  )
}

export default function LibraryResults({ favoriteKeys, items, onToggleFavorite }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      {items.map((item) => (
        <LibraryResult
          key={`${item.category}:${item.id}`}
          favoriteKeys={favoriteKeys}
          item={item}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  )
}
