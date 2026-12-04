import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Button from '../../../components/ui/Button'
import { TOUR_STEPS } from '../services/onboarding'

const SPOTLIGHT_PADDING = 6
const CARD_WIDTH = 320
const GAP = 14

/** The visible element for a tour stop: tab bar on phones, sidebar on desktop. */
function findTarget(id) {
  return [...document.querySelectorAll(`[data-tour="${id}"]`)]
    .find((element) => {
      const rect = element.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0
    }) ?? null
}

function measure(id) {
  const rect = findTarget(id)?.getBoundingClientRect()
  return rect ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height } : null
}

function getCardPosition(rect) {
  const width = Math.min(CARD_WIDTH, window.innerWidth - 24)
  if (!rect) {
    return { left: (window.innerWidth - width) / 2, top: window.innerHeight / 3, width }
  }
  const clampLeft = (left) => Math.max(12, Math.min(left, window.innerWidth - width - 12))
  if (rect.top > window.innerHeight / 2) {
    return { left: clampLeft(rect.left + rect.width / 2 - width / 2), bottom: window.innerHeight - rect.top + GAP, width }
  }
  return { left: clampLeft(rect.left + rect.width + GAP), top: Math.max(12, rect.top - 8), width }
}

/**
 * Spotlight tour of the five main destinations. Enter or "Lanjut" moves on, Escape skips.
 * The last step offers "Mulai belajar".
 */
export default function LayoutTour({ onFinish }) {
  const [index, setIndex] = useState(0)
  const [rect, setRect] = useState(null)
  const cardRef = useRef(null)
  const primaryRef = useRef(null)
  const titleId = useId()
  const step = TOUR_STEPS[index]
  const isLast = index === TOUR_STEPS.length - 1

  const update = useCallback(() => setRect(measure(step.id)), [step.id])

  useLayoutEffect(() => {
    const frame = requestAnimationFrame(update)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [update])

  useEffect(() => {
    primaryRef.current?.focus()
  }, [index])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onFinish({ startLearning: false })
        return
      }
      if (event.key !== 'Tab' || !cardRef.current) return
      const focusable = [...cardRef.current.querySelectorAll('button:not([disabled])')]
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onFinish])

  const card = getCardPosition(rect)

  return createPortal(
    <div className="fixed inset-0 z-[70]">
      <div aria-hidden="true" className="absolute inset-0" />
      {rect ? (
        <div
          aria-hidden="true"
          data-testid="tour-spotlight"
          className="pointer-events-none fixed rounded-2xl shadow-[0_0_0_9999px_rgba(38,37,34,0.55)] ring-2 ring-accent transition-[top,left,width,height] duration-300 ease-out-soft motion-reduce:transition-none"
          style={{
            top: rect.top - SPOTLIGHT_PADDING,
            left: rect.left - SPOTLIGHT_PADDING,
            width: rect.width + SPOTLIGHT_PADDING * 2,
            height: rect.height + SPOTLIGHT_PADDING * 2,
          }}
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-ink/55" />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-toast-in fixed rounded-2xl border border-border bg-surface p-4 shadow-[0_18px_60px_rgba(38,37,34,0.25)]"
        style={{ left: card.left, top: card.top, bottom: card.bottom, width: card.width }}
      >
        <p className="text-xs font-semibold text-ink-muted">Tur {index + 1} dari {TOUR_STEPS.length}</p>
        <h2 id={titleId} className="mt-1 text-lg font-semibold text-ink">{step.title}</h2>
        <p className="mt-1 text-sm leading-6 text-ink-muted">{step.body}</p>
        <div className="mt-4 flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => onFinish({ startLearning: false })}>Lewati</Button>
          <span className="flex-1" />
          {index > 0 ? (
            <Button variant="secondary" size="sm" onClick={() => setIndex(index - 1)}>Kembali</Button>
          ) : null}
          <Button
            ref={primaryRef}
            size="sm"
            onClick={() => (isLast ? onFinish({ startLearning: true }) : setIndex(index + 1))}
          >
            {isLast ? 'Mulai belajar' : 'Lanjut'}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
