import { Check, Lock } from 'lucide-react'

/** Lesson number in a circle with a text status, so state never relies on colour alone. */
export function LessonMarker({ number, status }) {
  const tone = {
    done: 'bg-matcha text-white',
    next: 'bg-accent text-white',
    skipped: 'border border-dashed border-ink-muted/50 text-ink-muted',
    open: 'border border-border text-ink-muted',
    locked: 'bg-paper-deep text-ink-muted',
  }[status]
  return (
    <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold ${tone}`}>
      {status === 'done' ? <Check size={18} /> : status === 'locked' ? <Lock size={16} /> : number}
    </span>
  )
}
