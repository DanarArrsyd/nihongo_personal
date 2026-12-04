import { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { listProgress, setProgressStatus } from '../../db/progressRepository.js'
import { PersistenceContext } from '../persistence/PersistenceContext.js'

const LEARNED_STATUS = 'learning'

function toProgressId(script, kanaId) {
  return `${script}:${kanaId}`
}

/**
 * Kana marked as learned for one script, stored as `kana` progress status.
 * Marks update immediately; storage failures are reported but do not undo the mark.
 */
export default function useKanaLearned(script, repositories = {}) {
  const readProgress = repositories.listProgress ?? listProgress
  const writeStatus = repositories.setProgressStatus ?? setProgressStatus
  const reportFailure = useContext(PersistenceContext)?.reportFailure ?? console.error
  const [learned, setLearned] = useState({ script: null, ids: new Set() })

  useEffect(() => {
    let active = true
    Promise.resolve()
      .then(() => readProgress('kana'))
      .then((records) => {
        if (!active) return
        const prefix = `${script}:`
        const ids = records
          .filter((record) => record.itemId.startsWith(prefix) && record.status && record.status !== 'new')
          .map((record) => record.itemId.slice(prefix.length))
        setLearned((current) => ({
          script,
          ids: new Set([...ids, ...(current.script === script ? current.ids : [])]),
        }))
      })
      .catch(reportFailure)
    return () => { active = false }
  }, [readProgress, reportFailure, script])

  const learnedIds = useMemo(
    () => (learned.script === script ? learned.ids : new Set()),
    [learned, script],
  )

  const toggleLearned = useCallback((kanaId) => {
    const isLearned = learnedIds.has(kanaId)
    setLearned(() => {
      const ids = new Set(learnedIds)
      if (isLearned) ids.delete(kanaId)
      else ids.add(kanaId)
      return { script, ids }
    })
    Promise.resolve()
      .then(() => writeStatus({
        itemType: 'kana',
        itemId: toProgressId(script, kanaId),
        status: isLearned ? 'new' : LEARNED_STATUS,
        timestamp: new Date(),
      }))
      .catch(reportFailure)
  }, [learnedIds, reportFailure, script, writeStatus])

  return { learnedIds, toggleLearned }
}
