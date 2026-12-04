import { shuffle } from '../features/quiz/services/quizGeneration.js'

export const RECENT_ITEMS_KEY = 'nihongo-recent-items'
export const RECENT_ITEMS_LIMIT = 80

function getStorage() {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

/** Item key shared by every module: `module:itemId`. */
export function toItemKey(module, itemId) {
  return `${module}:${itemId}`
}

/**
 * Keys of recently shown items, most recent first.
 * This is a non-critical cache for variety, so a missing or broken value reads as empty.
 */
export function getRecentItems(storage = getStorage()) {
  if (!storage) return []
  try {
    const value = JSON.parse(storage.getItem(RECENT_ITEMS_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((key) => typeof key === 'string') : []
  } catch {
    return []
  }
}

/** Puts the given keys at the front of the recent list, keeping it unique and capped. */
export function rememberItems(keys, storage = getStorage()) {
  if (!storage || !Array.isArray(keys) || keys.length === 0) return
  const next = [...new Set([...keys, ...getRecentItems(storage)])].slice(0, RECENT_ITEMS_LIMIT)
  try {
    storage.setItem(RECENT_ITEMS_KEY, JSON.stringify(next))
  } catch (error) {
    console.warn('Recent items could not be saved', error)
  }
}

/**
 * Picks `count` items at random while pushing recently shown ones to the back.
 * Items are shuffled first; recently shown items then move behind fresh ones, the most
 * recent last. With no recent overlap this is a plain random sample.
 */
export function selectFreshItems({ count, getKey, items, recent = [], rng = Math.random }) {
  if (!Array.isArray(items) || !Number.isInteger(count) || count < 1) return []

  const recentIndex = new Map(recent.map((key, index) => [key, index]))
  const ranked = shuffle(items, rng).map((item, order) => {
    const index = recentIndex.get(getKey(item))
    return { item, order, penalty: index === undefined ? 0 : recent.length - index }
  })

  ranked.sort((left, right) => left.penalty - right.penalty || left.order - right.order)
  return ranked.slice(0, Math.min(count, ranked.length)).map(({ item }) => item)
}
