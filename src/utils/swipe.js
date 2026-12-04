export const SWIPE_THRESHOLD = 90
export const FLICK_VELOCITY = 0.6
export const FLICK_MIN_DISTANCE = 30
export const TAP_TOLERANCE = 10

/** Returns the direction of the larger axis of movement, or null for no movement. */
export function getDominantDirection({ dx, dy }) {
  if (dx === 0 && dy === 0) return null
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 'right' : 'left'
  return dy > 0 ? 'down' : 'up'
}

/**
 * Resolves a finished drag into a swipe direction.
 * A swipe counts when it travels past `threshold`, or when it is a fast flick
 * (velocity in px/ms) that still travelled at least `FLICK_MIN_DISTANCE`.
 * Returns null when the drag is too short or goes in a direction that is not allowed.
 */
export function getSwipeDirection(
  { dx, dy, velocity = 0 },
  { directions, threshold = SWIPE_THRESHOLD } = {},
) {
  const direction = getDominantDirection({ dx, dy })
  if (!direction || (directions && !directions.includes(direction))) return null

  const distance = direction === 'left' || direction === 'right' ? Math.abs(dx) : Math.abs(dy)
  if (distance >= threshold) return direction
  if (velocity >= FLICK_VELOCITY && distance >= FLICK_MIN_DISTANCE) return direction
  return null
}

/** Keeps only the axis movement that the allowed directions can use. */
export function clampOffset({ dx, dy }, directions) {
  if (!directions) return { x: dx, y: dy }

  const allows = (direction) => directions.includes(direction)
  let x = 0
  let y = 0

  if ((dx < 0 && allows('left')) || (dx > 0 && allows('right'))) x = dx
  if ((dy < 0 && allows('up')) || (dy > 0 && allows('down'))) y = dy

  return { x, y }
}
