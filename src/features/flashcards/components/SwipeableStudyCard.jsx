import { useEffect, useRef, useState } from 'react'
import useReducedMotion from '../../../hooks/useReducedMotion'
import useSwipeGesture from '../../../hooks/useSwipeGesture'
import { SWIPE_THRESHOLD } from '../../../utils/swipe'
import { RATING_OPTIONS } from './ratingOptions.js'
import StudyCard from './StudyCard.jsx'

const EXIT_DURATION_MS = 200
const PREVIEW_MIN_OFFSET = 16
const MAX_TILT_DEG = 12
const SWIPE_DIRECTIONS = ['left', 'right']
const NO_DIRECTIONS = []

const swipeRatings = {
  left: RATING_OPTIONS.find((option) => option.value === 'again'),
  right: RATING_OPTIONS.find((option) => option.value === 'good'),
}

function getPreviewDirection(x) {
  if (x > PREVIEW_MIN_OFFSET) return 'right'
  if (x < -PREVIEW_MIN_OFFSET) return 'left'
  return null
}

function SwipeLabel({ direction, strength }) {
  const option = swipeRatings[direction]
  const Icon = option.icon
  const side = direction === 'right' ? 'left-4 -rotate-6' : 'right-4 rotate-6'

  return (
    <span
      aria-hidden="true"
      data-testid="swipe-label"
      style={{ opacity: strength }}
      className={`pointer-events-none absolute top-4 z-10 inline-flex items-center gap-1.5 rounded-xl border-2 border-current bg-surface px-3 py-1.5 text-sm font-bold tracking-[0.08em] uppercase ${option.iconClass} ${side}`}
    >
      <Icon size={16} />
      {option.label}
    </span>
  )
}

/**
 * StudyCard with touch and pointer gestures.
 * Before reveal a tap shows the answer; after reveal a swipe right rates Good and left rates Again.
 * Rating buttons stay the accessible path, so the gesture layer is pointer-only.
 */
export default function SwipeableStudyCard({ onRate, onReveal, revealed, ...cardProps }) {
  const reducedMotion = useReducedMotion()
  const [exitDirection, setExitDirection] = useState(null)
  const exitTimeoutRef = useRef(null)

  useEffect(() => () => clearTimeout(exitTimeoutRef.current), [])

  const { dragging, handlers, offset } = useSwipeGesture({
    directions: revealed ? SWIPE_DIRECTIONS : NO_DIRECTIONS,
    enabled: !exitDirection,
    onSwipe: (direction) => {
      const rating = swipeRatings[direction].value
      if (reducedMotion) {
        onRate(rating)
        return
      }
      setExitDirection(direction)
      exitTimeoutRef.current = setTimeout(() => onRate(rating), EXIT_DURATION_MS)
    },
    onTap: () => {
      if (!revealed) onReveal()
    },
  })

  const exitDistance = typeof window === 'undefined' ? 600 : window.innerWidth
  const x = exitDirection ? (exitDirection === 'right' ? exitDistance : -exitDistance) : offset.x
  const tilt = Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, x / 18))
  const previewDirection = exitDirection ?? getPreviewDirection(offset.x)
  const strength = exitDirection ? 1 : Math.min(Math.abs(offset.x) / SWIPE_THRESHOLD, 1)

  return (
    <div>
      <div
        {...handlers}
        data-testid="swipeable-card"
        style={{
          opacity: exitDirection ? 0 : 1,
          transform: x ? `translateX(${x}px) rotate(${tilt}deg)` : undefined,
          transition: dragging ? 'none' : `transform ${EXIT_DURATION_MS}ms var(--ease-out-soft), opacity ${EXIT_DURATION_MS}ms ease-out`,
        }}
        className={`relative touch-pan-y select-none motion-reduce:transition-none ${revealed ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-pointer'}`}
      >
        {previewDirection ? <SwipeLabel direction={previewDirection} strength={strength} /> : null}
        <StudyCard revealed={revealed} {...cardProps} />
      </div>
      <p className="mt-3 text-center text-xs text-ink-muted">
        {revealed ? 'Geser kanan = Good · geser kiri = Again' : 'Ketuk kartu untuk membuka jawaban'}
      </p>
    </div>
  )
}
