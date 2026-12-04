import { describe, expect, it } from 'vitest'
import { getRecentItems, RECENT_ITEMS_KEY, RECENT_ITEMS_LIMIT, rememberItems, selectFreshItems } from './recentItems'

function createStorage(initial = {}) {
  const data = { ...initial }
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value) },
    data,
  }
}

const items = Array.from({ length: 20 }, (_, index) => ({ id: `item-${index}` }))
const getKey = (item) => `vocabulary:${item.id}`

describe('recent items', () => {
  it('reads an empty list from missing or broken storage', () => {
    expect(getRecentItems(null)).toEqual([])
    expect(getRecentItems(createStorage({ [RECENT_ITEMS_KEY]: 'not json' }))).toEqual([])
  })

  it('remembers keys most recent first, unique, and capped', () => {
    const storage = createStorage()
    rememberItems(['a', 'b'], storage)
    rememberItems(['c', 'a'], storage)
    expect(getRecentItems(storage)).toEqual(['c', 'a', 'b'])

    rememberItems(Array.from({ length: 100 }, (_, index) => `k${index}`), storage)
    expect(getRecentItems(storage)).toHaveLength(RECENT_ITEMS_LIMIT)
  })
})

describe('selectFreshItems', () => {
  it('avoids recently shown items when enough fresh ones exist', () => {
    const recent = items.slice(0, 10).map(getKey)
    for (let run = 0; run < 20; run += 1) {
      const picked = selectFreshItems({ items, count: 10, getKey, recent })
      expect(picked.every((item) => !recent.includes(getKey(item)))).toBe(true)
    }
  })

  it('still fills the session from recent items when the pool is small', () => {
    const recent = items.map(getKey)
    expect(selectFreshItems({ items, count: 10, getKey, recent })).toHaveLength(10)
  })

  it('returns unique items and handles invalid input', () => {
    const picked = selectFreshItems({ items, count: 10, getKey })
    expect(new Set(picked.map(getKey)).size).toBe(10)
    expect(selectFreshItems({ items, count: 0, getKey })).toEqual([])
    expect(selectFreshItems({ items: null, count: 3, getKey })).toEqual([])
  })

  it('does not always start with the same item', () => {
    const firsts = new Set(Array.from({ length: 30 }, () => selectFreshItems({ items, count: 5, getKey })[0].id))
    expect(firsts.size).toBeGreaterThan(3)
  })
})
