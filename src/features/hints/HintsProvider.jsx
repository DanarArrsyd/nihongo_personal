import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getSetting, setSetting } from '../../db/settingsRepository.js'
import { HintsContext } from './hintsContext'
import { HINTS_SETTING_KEY, readHints } from './services/hints'

const defaultRepositories = { getSetting, setSetting }

/**
 * Remembers which gesture hints were seen, in one `hints` record in `settings`.
 * Hints stay hidden until the record is loaded, so they never flash for returning users.
 */
export default function HintsProvider({ children, repositories = defaultRepositories }) {
  const [hints, setHints] = useState(() => readHints(null))
  const [loaded, setLoaded] = useState(false)
  const [replaying, setReplaying] = useState(() => new Set())
  const hintsRef = useRef(hints)

  useEffect(() => {
    let active = true
    Promise.resolve()
      .then(() => repositories.getSetting(HINTS_SETTING_KEY))
      .then((value) => {
        if (!active) return
        const stored = readHints(value)
        hintsRef.current = stored
        setHints(stored)
      })
      .catch((error) => console.warn('Gesture hints could not be loaded', error))
      .finally(() => { if (active) setLoaded(true) })
    return () => { active = false }
  }, [repositories])

  const save = useCallback((next) => {
    hintsRef.current = next
    setHints(next)
    Promise.resolve()
      .then(() => repositories.setSetting(HINTS_SETTING_KEY, next))
      .catch((error) => console.warn('Gesture hints could not be saved', error))
  }, [repositories])

  const markSeen = useCallback((id) => {
    setReplaying((current) => {
      if (!current.has(id)) return current
      const next = new Set(current)
      next.delete(id)
      return next
    })
    if (hintsRef.current.seen[id]) return
    save({ seen: { ...hintsRef.current.seen, [id]: new Date().toISOString() } })
  }, [save])

  const replay = useCallback((id) => setReplaying((current) => new Set(current).add(id)), [])
  const resetAll = useCallback(() => save({ seen: {} }), [save])

  const value = useMemo(() => ({ hints, loaded, markSeen, replay, replaying, resetAll }), [hints, loaded, markSeen, replay, replaying, resetAll])
  return <HintsContext.Provider value={value}>{children}</HintsContext.Provider>
}
