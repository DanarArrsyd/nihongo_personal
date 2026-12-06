import { Hand } from 'lucide-react'
import useCoarsePointer from '../../../hooks/useCoarsePointer'
import useHint from '../useHint'

/**
 * One-time hint for a swipe gesture: a hand moving left and right with one sentence.
 * Shown only on touch screens, until the learner taps "Oke".
 */
export default function SwipeHint({ className = '', direction = 'horizontal', id, text }) {
  const hint = useHint(id)
  const coarse = useCoarsePointer()
  if (!hint.show || !coarse) return null

  return (
    <div role="note" className={`flex items-center gap-3 rounded-2xl border border-gold/40 bg-[#F8EEDC] px-4 py-3 text-sm text-[#7B5528] ${className}`}>
      <Hand aria-hidden="true" size={22} className={`shrink-0 ${direction === 'down' ? 'swipe-hint-down' : 'swipe-hint-hand'}`} />
      <p className="min-w-0 flex-1 leading-5">{text}</p>
      <button
        type="button"
        onClick={hint.dismiss}
        className="min-h-9 shrink-0 rounded-xl bg-surface px-3 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Oke
      </button>
    </div>
  )
}
