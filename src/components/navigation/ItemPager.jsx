import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import SwipeHint from '../../features/hints/components/SwipeHint'
import { HINT_IDS } from '../../features/hints/services/hints'

const linkClassName =
  'flex min-h-14 min-w-0 flex-1 items-center gap-2 rounded-2xl border border-border bg-surface px-3 text-sm text-ink transition-[background-color,transform] hover:bg-paper-deep active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function PagerLink({ direction, item }) {
  if (!item) return <span aria-hidden="true" className="flex-1" />

  const isNext = direction === 'next'
  const Icon = isNext ? ChevronRight : ChevronLeft

  return (
    <Link
      to={item.to}
      viewTransition
      aria-label={`${isNext ? 'Berikutnya' : 'Sebelumnya'}: ${item.label}`}
      className={`${linkClassName} ${isNext ? 'justify-end text-right' : ''}`}
    >
      {isNext ? null : <Icon aria-hidden="true" size={18} className="shrink-0 text-ink-muted" />}
      <span className="min-w-0">
        <span className="block text-[0.68rem] font-bold tracking-[0.1em] text-ink-muted uppercase">
          {isNext ? 'Berikutnya' : 'Sebelumnya'}
        </span>
        <span lang={item.lang} className={`block truncate font-semibold ${item.lang === 'ja' ? 'font-japanese' : ''}`}>
          {item.label}
        </span>
      </span>
      {isNext ? <Icon aria-hidden="true" size={18} className="shrink-0 text-ink-muted" /> : null}
    </Link>
  )
}

/**
 * Previous/next navigation for detail pages, with the position in the list.
 * `previous` and `next` are `{ to, label, lang? }` or null.
 */
export default function ItemPager({ label = 'Navigasi materi', next, position, previous, total }) {
  return (
    <nav aria-label={label} className="mt-8">
      <SwipeHint id={HINT_IDS.swipeItems} className="mb-3" text="Geser halaman ke kiri atau kanan untuk pindah ke item berikutnya." />
      <p className="mb-2 text-center text-xs font-medium text-ink-muted">
        {position} dari {total}
        <span className="hidden [@media(pointer:coarse)]:inline"> · geser untuk pindah</span>
      </p>
      <div className="flex gap-2">
        <PagerLink direction="previous" item={previous} />
        <PagerLink direction="next" item={next} />
      </div>
    </nav>
  )
}
