import { useCallback, useContext } from 'react'
import { HintsContext } from './hintsContext'

/**
 * State of one gesture hint. Outside the provider (tests, isolated pages) hints
 * never show, so existing screens behave exactly as before.
 */
export default function useHint(id) {
  const context = useContext(HintsContext)
  const markSeen = context?.markSeen
  const replayHint = context?.replay
  const dismiss = useCallback(() => markSeen?.(id), [id, markSeen])
  const replay = useCallback(() => replayHint?.(id), [id, replayHint])
  if (!context) return { dismiss, replay, show: false }
  const show = context.replaying.has(id) || (context.loaded && !context.hints.seen[id])
  return { dismiss, replay, show }
}

/** Resets every gesture hint, for "Ulangi petunjuk". */
export function useResetHints() {
  return useContext(HintsContext)?.resetAll ?? null
}
