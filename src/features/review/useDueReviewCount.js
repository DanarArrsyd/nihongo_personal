import { useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { listDueReviews } from '../../db/reviewRepository.js'
import { PersistenceContext } from '../persistence/PersistenceContext.js'

/**
 * Number of reviews due now. Refreshes on every route change so the badge
 * updates after a review session. Returns 0 while loading or after a failure.
 */
export default function useDueReviewCount() {
  const { pathname } = useLocation()
  // The shell can render without PersistenceProvider (isolated page tests), so fall back to console.
  const reportFailure = useContext(PersistenceContext)?.reportFailure ?? console.error
  const [count, setCount] = useState(0)

  useEffect(() => {
    let isActive = true

    listDueReviews(new Date())
      .then((reviews) => {
        if (isActive) setCount(reviews.length)
      })
      .catch((error) => {
        if (isActive) {
          setCount(0)
          reportFailure(error)
        }
      })

    return () => {
      isActive = false
    }
  }, [pathname, reportFailure])

  return count
}
