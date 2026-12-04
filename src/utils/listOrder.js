import { shuffle } from '../features/quiz/services/quizGeneration.js'

export const LIST_ORDERS = {
  curriculum: 'curriculum',
  random: 'random',
  unstudied: 'unstudied',
}

/** Small deterministic generator so one visit keeps the same random order across re-renders. */
export function createSeededRng(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Orders a list for display.
 * - curriculum: data order
 * - random: shuffled with `seed`
 * - unstudied: items whose status is "new" first, each group in curriculum order
 */
export function applyListOrder(items, order, { getStatus = () => 'new', seed = 1 } = {}) {
  if (order === LIST_ORDERS.random) return shuffle(items, createSeededRng(seed))
  if (order === LIST_ORDERS.unstudied) {
    const fresh = items.filter((item) => getStatus(item.id) === 'new')
    const studied = items.filter((item) => getStatus(item.id) !== 'new')
    return [...fresh, ...studied]
  }
  return items
}
