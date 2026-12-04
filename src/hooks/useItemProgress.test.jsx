import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import useItemProgress from './useItemProgress'

describe('useItemProgress', () => {
  it('loads the stored status and saves changes', async () => {
    const repositories = {
      getProgress: vi.fn().mockResolvedValue({ status: 'familiar' }),
      setProgressStatus: vi.fn().mockResolvedValue({}),
    }
    const { result } = renderHook(() => useItemProgress('kanji', 'n5-kanji-001', repositories))

    await waitFor(() => expect(result.current.status).toBe('familiar'))
    act(() => result.current.setStatus('mastered'))

    expect(result.current.status).toBe('mastered')
    await waitFor(() => expect(repositories.setProgressStatus).toHaveBeenCalledWith(
      expect.objectContaining({ itemType: 'kanji', itemId: 'n5-kanji-001', status: 'mastered' }),
    ))
  })

  it('falls back to new when storage fails', async () => {
    const error = new Error('blocked')
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const repositories = { getProgress: vi.fn().mockRejectedValue(error), setProgressStatus: vi.fn() }
    const { result } = renderHook(() => useItemProgress('grammar', 'n5-grammar-001', repositories))

    await waitFor(() => expect(consoleError).toHaveBeenCalledWith(error))
    expect(result.current.status).toBe('new')
    consoleError.mockRestore()
  })
})
