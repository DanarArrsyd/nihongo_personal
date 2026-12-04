import { renderHook, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { PersistenceContext } from '../persistence/PersistenceContext'
import useDueReviewCount from './useDueReviewCount'

const listDueReviews = vi.hoisted(() => vi.fn())

vi.mock('../../db/reviewRepository.js', () => ({ listDueReviews }))

function createWrapper(reportFailure) {
  return function Wrapper({ children }) {
    return (
      <MemoryRouter>
        <PersistenceContext.Provider value={{ reportFailure, message: null, dismissFailure: () => {} }}>
          {children}
        </PersistenceContext.Provider>
      </MemoryRouter>
    )
  }
}

describe('useDueReviewCount', () => {
  it('counts the reviews that are due now', async () => {
    listDueReviews.mockResolvedValueOnce([{ itemId: 'a' }, { itemId: 'b' }])

    const { result } = renderHook(() => useDueReviewCount(), { wrapper: createWrapper(vi.fn()) })

    await waitFor(() => expect(result.current).toBe(2))
  })

  it('reports storage failures and falls back to zero', async () => {
    const error = new Error('blocked')
    const reportFailure = vi.fn()
    listDueReviews.mockRejectedValueOnce(error)

    const { result } = renderHook(() => useDueReviewCount(), { wrapper: createWrapper(reportFailure) })

    await waitFor(() => expect(reportFailure).toHaveBeenCalledWith(error))
    expect(result.current).toBe(0)
  })
})
