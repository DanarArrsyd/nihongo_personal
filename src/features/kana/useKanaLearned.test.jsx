import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import useKanaLearned from './useKanaLearned'

describe('useKanaLearned', () => {
  it('loads learned kana for the script and saves toggles', async () => {
    const repositories = {
      listProgress: vi.fn().mockResolvedValue([
        { itemType: 'kana', itemId: 'hiragana:a', status: 'learning' },
        { itemType: 'kana', itemId: 'hiragana:i', status: 'new' },
        { itemType: 'kana', itemId: 'katakana:u', status: 'learning' },
      ]),
      setProgressStatus: vi.fn().mockResolvedValue({}),
    }
    const { result } = renderHook(() => useKanaLearned('hiragana', repositories))

    await waitFor(() => expect([...result.current.learnedIds]).toEqual(['a']))

    act(() => result.current.toggleLearned('ka'))
    expect(result.current.learnedIds.has('ka')).toBe(true)
    await waitFor(() => expect(repositories.setProgressStatus).toHaveBeenCalledWith(
      expect.objectContaining({ itemType: 'kana', itemId: 'hiragana:ka', status: 'learning' }),
    ))

    act(() => result.current.toggleLearned('a'))
    expect(result.current.learnedIds.has('a')).toBe(false)
    await waitFor(() => expect(repositories.setProgressStatus).toHaveBeenLastCalledWith(
      expect.objectContaining({ itemId: 'hiragana:a', status: 'new' }),
    ))
  })
})
