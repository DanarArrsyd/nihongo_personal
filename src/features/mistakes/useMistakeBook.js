import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { listQuizHistory } from '../../db/quizHistoryRepository.js'
import { getSetting, setSetting } from '../../db/settingsRepository.js'
import { PersistenceContext } from '../persistence/PersistenceContext.js'
import { buildMistakeBook, MISTAKE_BOOK_SETTING_KEY, readMistakeSettings } from './services/mistakeBook.js'
import { resolveMistakeEntries } from './services/mistakeItems.js'

const defaultRepositories = { getSetting, listQuizHistory, setSetting }

function logFailure(error) {
  console.warn('Mistake book storage failed', error)
}

/**
 * The mistake book, built from quiz history every time it loads. Dismissals
 * ("Sudah paham") live in one `mistakeBook` record in `settings`.
 */
export default function useMistakeBook({ repositories = defaultRepositories } = {}) {
  // Outside the persistence provider (isolated pages, tests) failures are only logged.
  const reportFailure = useContext(PersistenceContext)?.reportFailure ?? logFailure
  const [state, setState] = useState({ history: [], settings: readMistakeSettings(null), status: 'loading' })
  const [version, setVersion] = useState(0)
  const settingsRef = useRef(state.settings)

  useEffect(() => {
    let active = true
    Promise.all([repositories.listQuizHistory(), repositories.getSetting(MISTAKE_BOOK_SETTING_KEY)])
      .then(([history, stored]) => {
        if (!active) return
        const settings = readMistakeSettings(stored)
        settingsRef.current = settings
        setState({ history, settings, status: 'ready' })
      })
      .catch((error) => {
        reportFailure(error)
        if (active) setState((current) => ({ ...current, status: 'error' }))
      })
    return () => { active = false }
  }, [repositories, reportFailure, version])

  const entries = useMemo(
    () => resolveMistakeEntries(buildMistakeBook(state.history, state.settings.dismissed)),
    [state.history, state.settings],
  )

  const dismiss = useCallback((key) => {
    const settings = { dismissed: { ...settingsRef.current.dismissed, [key]: new Date().toISOString() } }
    settingsRef.current = settings
    setState((current) => ({ ...current, settings }))
    Promise.resolve()
      .then(() => repositories.setSetting(MISTAKE_BOOK_SETTING_KEY, settings))
      .catch(reportFailure)
  }, [repositories, reportFailure])

  const reload = useCallback(() => setVersion((current) => current + 1), [])

  return { dismiss, entries, history: state.history, reload, settings: state.settings, status: state.status }
}
