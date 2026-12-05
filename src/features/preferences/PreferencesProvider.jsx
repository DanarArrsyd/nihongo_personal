import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getSetting, setSetting } from '../../db/settingsRepository.js'
import { PreferencesContext } from './preferencesContext'
import { PREFERENCES_SETTING_KEY, readPreferences } from './services/preferences'

const defaultRepositories = { getSetting, setSetting }

/**
 * Text size, furigana, and answer sounds, stored as one `preferences` record in `settings`.
 * Text size scales the root font size, so every rem-based size and tap target grows with it.
 */
export default function PreferencesProvider({ children, repositories = defaultRepositories }) {
  const [preferences, setPreferences] = useState(() => readPreferences(null))
  const [loaded, setLoaded] = useState(false)
  const preferencesRef = useRef(preferences)

  useEffect(() => {
    let active = true
    Promise.resolve()
      .then(() => repositories.getSetting(PREFERENCES_SETTING_KEY))
      .then((value) => {
        if (!active) return
        const stored = readPreferences(value)
        preferencesRef.current = stored
        setPreferences(stored)
      })
      .catch((error) => console.warn('Display preferences could not be loaded', error))
      .finally(() => { if (active) setLoaded(true) })
    return () => { active = false }
  }, [repositories])

  useEffect(() => {
    const root = document.documentElement
    if (preferences.textSize === 'large') root.dataset.textSize = 'large'
    else delete root.dataset.textSize
    return () => { delete root.dataset.textSize }
  }, [preferences.textSize])

  const save = useCallback((changes) => {
    const next = { ...preferencesRef.current, ...changes }
    preferencesRef.current = next
    setPreferences(next)
    Promise.resolve()
      .then(() => repositories.setSetting(PREFERENCES_SETTING_KEY, next))
      .catch((error) => console.warn('Display preferences could not be saved', error))
  }, [repositories])

  const setTextSize = useCallback((textSize) => save({ textSize }), [save])
  const setFurigana = useCallback((furigana) => save({ furigana }), [save])
  const setSound = useCallback((sound) => save({ sound }), [save])

  const value = useMemo(() => ({
    furiganaChoice: preferences.furigana,
    loaded,
    setFurigana,
    setSound,
    setTextSize,
    sound: preferences.sound,
    textSize: preferences.textSize,
  }), [loaded, preferences, setFurigana, setSound, setTextSize])

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}
