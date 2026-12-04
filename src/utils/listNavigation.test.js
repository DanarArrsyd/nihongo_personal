import { describe, expect, it } from 'vitest'
import { getAdjacentItems } from './listNavigation'
import { matchesQuery, normalizeQuery } from './search'

const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]

describe('getAdjacentItems', () => {
  it('returns neighbours in the middle of the list', () => {
    expect(getAdjacentItems(items, 'b')).toEqual({ index: 1, previous: items[0], next: items[2] })
  })

  it('returns null at the edges', () => {
    expect(getAdjacentItems(items, 'a').previous).toBeNull()
    expect(getAdjacentItems(items, 'c').next).toBeNull()
  })

  it('handles unknown ids', () => {
    expect(getAdjacentItems(items, 'x')).toEqual({ index: -1, previous: null, next: null })
  })
})

describe('search helpers', () => {
  it('normalises and matches across nested values', () => {
    const query = normalizeQuery('  MaKan ')
    expect(query).toBe('makan')
    expect(matchesQuery(['食', ['makan', 'makanan']], query)).toBe(true)
    expect(matchesQuery(['飲', ['minum']], query)).toBe(false)
    expect(matchesQuery(['飲'], '')).toBe(true)
  })
})
