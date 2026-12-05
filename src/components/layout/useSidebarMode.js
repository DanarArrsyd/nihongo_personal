import { useCallback, useEffect, useState } from 'react'
import { isTypingTarget, readStoredSidebarMode, resolveSidebarMode, storeSidebarMode, WIDE_QUERY } from './sidebarMode'

const DESKTOP_QUERY = '(min-width: 64rem)'

function matches(query) {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(query).matches
    : true
}

/**
 * Desktop sidebar mode: `expanded` or `rail`. The user's choice is remembered;
 * without one, the mode follows the screen width. `[` toggles it on desktop.
 */
export default function useSidebarMode({ shortcutEnabled = true } = {}) {
  const [stored, setStored] = useState(() => readStoredSidebarMode())
  const [isWide, setIsWide] = useState(() => matches(WIDE_QUERY))
  const mode = resolveSidebarMode(stored, isWide)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined
    const query = window.matchMedia(WIDE_QUERY)
    const update = () => setIsWide(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const toggle = useCallback(() => {
    const next = mode === 'expanded' ? 'rail' : 'expanded'
    storeSidebarMode(next)
    setStored(next)
  }, [mode])

  useEffect(() => {
    if (!shortcutEnabled) return undefined
    function handleKey(event) {
      if (event.key !== '[' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (isTypingTarget(event.target) || !matches(DESKTOP_QUERY)) return
      event.preventDefault()
      toggle()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [shortcutEnabled, toggle])

  return { mode, toggle }
}
