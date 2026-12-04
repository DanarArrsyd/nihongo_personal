import { useNavigate } from 'react-router-dom'
import useSwipeGesture from '../../hooks/useSwipeGesture'

const DIRECTIONS = ['left', 'right']

/**
 * Swipe left opens `nextTo`, swipe right opens `previousTo`.
 * Touch and pen only, so mouse users keep normal text selection.
 */
export default function useSwipeNavigation({ nextTo, previousTo }) {
  const navigate = useNavigate()
  const { handlers } = useSwipeGesture({
    directions: DIRECTIONS,
    ignoreMouse: true,
    onSwipe: (direction) => {
      const target = direction === 'left' ? nextTo : previousTo
      if (target) navigate(target, { viewTransition: true })
    },
  })

  return handlers
}
