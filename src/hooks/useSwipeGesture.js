import { useCallback, useRef, useState } from 'react'
import { clampOffset, getSwipeDirection, SWIPE_THRESHOLD, TAP_TOLERANCE } from '../utils/swipe'

const INTERACTIVE_SELECTOR = 'button, a[href], input, textarea, select, summary, [role="button"], [role="link"]'
const RESTING_OFFSET = { x: 0, y: 0 }

function getTime(event) {
  return typeof event.timeStamp === 'number' ? event.timeStamp : performance.now()
}

/**
 * Pointer-based swipe and tap detection for one element.
 * Spread `handlers` on the element. `offset` follows the pointer on the allowed axes
 * and returns to zero when the gesture ends, so callers own any exit animation.
 * A drag may start on a button or link: the pointer is only captured once it moves past the tap
 * tolerance, so plain taps still reach those controls and do not count as `onTap`.
 */
export default function useSwipeGesture({
  directions,
  enabled = true,
  ignoreMouse = false,
  onSwipe,
  onTap,
  threshold = SWIPE_THRESHOLD,
}) {
  const [offset, setOffset] = useState(RESTING_OFFSET)
  const [dragging, setDragging] = useState(false)
  const startRef = useRef(null)

  const reset = useCallback(() => {
    startRef.current = null
    setDragging(false)
    setOffset(RESTING_OFFSET)
  }, [])

  const onPointerDown = useCallback((event) => {
    if (!enabled || startRef.current) return
    if (event.pointerType === 'mouse' && (ignoreMouse || event.button !== 0)) return

    startRef.current = {
      captured: false,
      element: event.currentTarget,
      id: event.pointerId,
      onControl: Boolean(event.target?.closest?.(INTERACTIVE_SELECTOR)),
      time: getTime(event),
      x: event.clientX,
      y: event.clientY,
    }
  }, [enabled, ignoreMouse])

  const onPointerMove = useCallback((event) => {
    const start = startRef.current
    if (!start || event.pointerId !== start.id) return

    const delta = { dx: event.clientX - start.x, dy: event.clientY - start.y }
    if (Math.hypot(delta.dx, delta.dy) > TAP_TOLERANCE) {
      if (!start.captured) {
        start.captured = true
        start.element?.setPointerCapture?.(event.pointerId)
      }
      setDragging(true)
    }
    setOffset(clampOffset(delta, directions))
  }, [directions])

  const onPointerUp = useCallback((event) => {
    const start = startRef.current
    if (!start || event.pointerId !== start.id) return

    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    const elapsed = Math.max(getTime(event) - start.time, 1)
    reset()

    if (Math.hypot(dx, dy) <= TAP_TOLERANCE) {
      if (!start.onControl) onTap?.(event)
      return
    }

    const velocity = Math.max(Math.abs(dx), Math.abs(dy)) / elapsed
    const direction = getSwipeDirection({ dx, dy, velocity }, { directions, threshold })
    if (direction) onSwipe?.(direction)
  }, [directions, onSwipe, onTap, reset, threshold])

  const onPointerCancel = useCallback((event) => {
    if (startRef.current && event.pointerId === startRef.current.id) reset()
  }, [reset])

  return {
    dragging,
    handlers: { onPointerCancel, onPointerDown, onPointerMove, onPointerUp },
    offset,
  }
}
