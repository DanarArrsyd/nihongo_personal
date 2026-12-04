import { useCallback, useContext, useEffect, useState } from 'react'
import { getProgress, setProgressStatus } from '../db/progressRepository.js'
import { PersistenceContext } from '../features/persistence/PersistenceContext.js'

/**
 * Learning status for one item, read from and written to the local `progress` table.
 * Falls back to "new" while loading or when storage is unavailable.
 */
export default function useItemProgress(itemType, itemId, repositories = {}) {
  const readProgress = repositories.getProgress ?? getProgress
  const writeStatus = repositories.setProgressStatus ?? setProgressStatus
  const reportFailure = useContext(PersistenceContext)?.reportFailure ?? console.error
  const [state, setState] = useState({ key: null, status: 'new' })
  const key = `${itemType}:${itemId}`

  useEffect(() => {
    let active = true
    Promise.resolve()
      .then(() => readProgress(itemType, itemId))
      .then((record) => {
        if (active) setState({ key, status: record?.status ?? 'new' })
      })
      .catch((error) => {
        reportFailure(error)
        if (active) setState({ key, status: 'new' })
      })
    return () => { active = false }
  }, [itemId, itemType, key, readProgress, reportFailure])

  const setStatus = useCallback((status) => {
    setState({ key, status })
    Promise.resolve()
      .then(() => writeStatus({ itemType, itemId, status, timestamp: new Date() }))
      .catch(reportFailure)
  }, [itemId, itemType, key, reportFailure, writeStatus])

  return { status: state.key === key ? state.status : 'new', setStatus }
}
