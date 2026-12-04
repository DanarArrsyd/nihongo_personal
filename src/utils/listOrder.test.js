import { describe, expect, it } from 'vitest'
import { applyListOrder, createSeededRng, LIST_ORDERS } from './listOrder'

const items = Array.from({ length: 12 }, (_, index) => ({ id: `item-${index}` }))

describe('applyListOrder', () => {
  it('keeps curriculum order', () => {
    expect(applyListOrder(items, LIST_ORDERS.curriculum)).toBe(items)
  })

  it('shuffles the same way for the same seed and differently across seeds', () => {
    const first = applyListOrder(items, LIST_ORDERS.random, { seed: 7 })
    expect(applyListOrder(items, LIST_ORDERS.random, { seed: 7 })).toEqual(first)
    const starts = new Set(Array.from({ length: 20 }, (_, seed) => applyListOrder(items, LIST_ORDERS.random, { seed })[0].id))
    expect(starts.size).toBeGreaterThan(3)
    expect(new Set(first.map((item) => item.id)).size).toBe(items.length)
  })

  it('puts unstudied items first', () => {
    const studied = new Set(['item-0', 'item-1'])
    const ordered = applyListOrder(items, LIST_ORDERS.unstudied, { getStatus: (id) => (studied.has(id) ? 'learning' : 'new') })
    expect(ordered[0].id).toBe('item-2')
    expect(ordered.slice(-2).map((item) => item.id)).toEqual(['item-0', 'item-1'])
  })

  it('produces numbers in [0, 1)', () => {
    const rng = createSeededRng(42)
    for (let index = 0; index < 50; index += 1) {
      const value = rng()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })
})
