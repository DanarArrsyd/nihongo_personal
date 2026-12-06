import { ArrowLeft, ArrowRight, Check, Hand, RefreshCcw } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import Button from '../../../components/ui/Button'
import useReducedMotion from '../../../hooks/useReducedMotion'
import useSwipeGesture from '../../../hooks/useSwipeGesture'

const DIRECTIONS = ['left', 'right']
const TASKS = [
  { direction: 'right', label: 'Good', meaning: 'cukup ingat', instruction: 'Geser kartu ke kanan', tone: 'text-blue-muted', icon: Check },
  { direction: 'left', label: 'Again', meaning: 'belum ingat, muncul lagi nanti', instruction: 'Sekarang geser ke kiri', tone: 'text-accent', icon: RefreshCcw },
]

function DemoLabel({ task, className = '', style }) {
  const Icon = task.icon
  return (
    <span
      aria-hidden="true"
      style={style}
      className={`pointer-events-none absolute top-3 inline-flex items-center gap-1 rounded-lg border-2 border-current bg-surface px-2 py-1 text-xs font-bold tracking-[0.08em] uppercase ${task.tone} ${task.direction === 'right' ? 'left-3 -rotate-6' : 'right-3 rotate-6'} ${className}`}
    >
      <Icon size={13} /> {task.label}
    </span>
  )
}

/** Card that plays the gestures by itself: tap to flip, swipe right, swipe left. */
function DemoCard({ animated }) {
  return (
    <div className="relative mx-auto h-40 w-56 [perspective:600px]">
      <div className={`relative grid h-full place-items-center rounded-3xl border border-border bg-surface shadow-[0_12px_30px_rgba(38,37,34,0.1)] ${animated ? 'coach-card' : ''}`}>
        <DemoLabel task={TASKS[0]} className={animated ? 'coach-label-right' : 'opacity-0'} />
        <DemoLabel task={TASKS[1]} className={animated ? 'coach-label-left' : 'opacity-0'} />
        <span lang="ja" className="font-japanese text-4xl font-semibold text-ink">食べる</span>
        <span className={`absolute bottom-3 text-sm font-semibold text-ink-muted ${animated ? 'coach-answer' : ''}`}>makan</span>
      </div>
      {animated ? <Hand aria-hidden="true" size={30} className="coach-hand absolute -bottom-5 left-1/2 text-ink" /> : null}
    </div>
  )
}

/** Card the learner swipes to finish the tutorial; buttons do the same for keyboard users. */
function PracticeCard({ onDone }) {
  const [step, setStep] = useState(0)
  const [message, setMessage] = useState('')
  const [exit, setExit] = useState(null)
  const timeoutRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const task = TASKS[step]

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  function attempt(direction) {
    if (!task || exit) return
    if (direction !== task.direction) {
      setMessage(`Itu ke ${direction === 'right' ? 'kanan' : 'kiri'}. ${task.instruction.replace('Sekarang g', 'G')}, ya.`)
      return
    }
    setMessage(`${task.label}: ${task.meaning}.`)
    setExit(direction)
    timeoutRef.current = setTimeout(() => {
      setExit(null)
      if (step + 1 >= TASKS.length) onDone()
      else setStep(step + 1)
    }, reducedMotion ? 0 : 350)
  }

  const { dragging, handlers, offset } = useSwipeGesture({ directions: DIRECTIONS, enabled: !exit, onSwipe: attempt })
  const x = exit ? (exit === 'right' ? 260 : -260) : offset.x
  const preview = exit ?? (offset.x > 16 ? 'right' : offset.x < -16 ? 'left' : null)

  if (!task) return null

  return (
    <div>
      <p className="text-center text-base font-semibold text-ink">
        {task.instruction} <span className={task.tone}>({task.label})</span>
      </p>
      <div className="mt-4 overflow-hidden py-2">
        <div
          {...handlers}
          data-testid="coach-practice-card"
          style={{
            opacity: exit ? 0 : 1,
            transform: x ? `translateX(${x}px) rotate(${Math.max(-12, Math.min(12, x / 18))}deg)` : undefined,
            transition: dragging ? 'none' : 'transform 300ms var(--ease-out-soft), opacity 300ms ease-out',
          }}
          className="relative mx-auto grid h-36 w-52 cursor-grab touch-pan-y select-none place-items-center rounded-3xl border-2 border-dashed border-border bg-surface motion-reduce:transition-none"
        >
          {preview ? <DemoLabel task={TASKS.find((candidate) => candidate.direction === preview)} /> : null}
          <span className="flex items-center gap-2 text-sm font-semibold text-ink-muted">
            {task.direction === 'left' ? <ArrowLeft aria-hidden="true" size={18} /> : null}
            Geser aku
            {task.direction === 'right' ? <ArrowRight aria-hidden="true" size={18} /> : null}
          </span>
        </div>
      </div>
      <p role="status" className="mt-2 min-h-6 text-center text-sm text-ink-muted">{message}</p>
      <div className="mt-2 flex justify-center gap-2">
        <button type="button" onClick={() => attempt('left')} className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-border px-3 text-sm font-semibold text-ink hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-accent">
          <ArrowLeft aria-hidden="true" size={16} /> Geser kiri
        </button>
        <button type="button" onClick={() => attempt('right')} className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-border px-3 text-sm font-semibold text-ink hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-accent">
          Geser kanan <ArrowRight aria-hidden="true" size={16} />
        </button>
      </div>
      <p className="mt-1 text-center text-xs text-ink-muted">Langkah {step + 1} dari {TASKS.length}</p>
    </div>
  )
}

/**
 * First-visit tutorial for flashcards: a card that shows the gestures, then a card
 * the learner swipes right and left. Skippable at any time; Escape skips too.
 */
export default function FlashcardCoach({ onClose }) {
  const [phase, setPhase] = useState('watch')
  const reducedMotion = useReducedMotion()
  const titleId = useId()
  const dialogRef = useRef(null)

  useEffect(() => {
    dialogRef.current?.focus()
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[70] grid place-items-end bg-ink/40 p-0 sm:place-items-center sm:p-6">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="pb-safe w-full max-w-md animate-sheet-up rounded-t-3xl bg-paper p-5 shadow-[0_-12px_40px_rgba(38,37,34,0.18)] outline-none sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-accent uppercase">Cara pakai flashcard</p>
            <h2 id={titleId} className="mt-1 text-xl font-semibold text-ink">
              {phase === 'watch' ? 'Ketuk, lalu geser' : phase === 'try' ? 'Coba sendiri' : 'Mantap, kamu siap!'}
            </h2>
          </div>
          {phase !== 'done' ? (
            <button type="button" onClick={onClose} className="min-h-11 rounded-xl px-3 text-sm font-semibold text-ink-muted hover:bg-paper-deep hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">
              Lewati
            </button>
          ) : null}
        </div>

        {phase === 'watch' ? (
          <>
            <div className="mt-5 pb-4"><DemoCard animated={!reducedMotion} /></div>
            <ol className="mt-5 space-y-2 text-sm text-ink">
              <li className="flex gap-2"><span className="font-semibold text-ink-muted">1.</span> Ketuk kartu untuk melihat jawabannya.</li>
              <li className="flex gap-2"><span className="font-semibold text-ink-muted">2.</span><span>Geser ke <strong>kanan</strong> = <strong className="text-blue-muted">Good</strong> (cukup ingat).</span></li>
              <li className="flex gap-2"><span className="font-semibold text-ink-muted">3.</span><span>Geser ke <strong>kiri</strong> = <strong className="text-accent">Again</strong> (belum ingat, kartunya muncul lagi).</span></li>
              <li className="flex gap-2 text-ink-muted"><span className="font-semibold">·</span> Tidak mau geser? Pakai tombol di bawah kartu, atau tombol 1–4 dan Spasi di keyboard.</li>
            </ol>
            <Button block size="lg" className="mt-5" onClick={() => setPhase('try')}>
              <Hand aria-hidden="true" size={18} /> Coba sendiri
            </Button>
          </>
        ) : null}

        {phase === 'try' ? <div className="mt-5"><PracticeCard onDone={() => setPhase('done')} /></div> : null}

        {phase === 'done' ? (
          <>
            <p className="mt-3 text-sm leading-6 text-ink-muted">
              Kanan untuk yang sudah ingat, kiri untuk yang belum. Petunjuk ini bisa dibuka lagi lewat tombol ? di atas.
            </p>
            <Button block size="lg" className="mt-5" onClick={onClose}>Mulai belajar</Button>
          </>
        ) : null}
      </div>
    </div>
  )
}
