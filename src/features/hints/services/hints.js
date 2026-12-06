export const HINTS_SETTING_KEY = 'hints'

/** One id per gesture that is hard to guess. */
export const HINT_IDS = {
  flashcardSwipe: 'flashcard-swipe',
  sheetDrag: 'sheet-drag',
  swipeItems: 'swipe-items',
  swipePages: 'swipe-pages',
}

/** Normalises the stored `hints` record: `{ seen: { [hintId]: ISO date } }`. */
export function readHints(value) {
  const seen = value && typeof value === 'object' && value.seen && typeof value.seen === 'object' ? value.seen : {}
  return {
    seen: Object.fromEntries(Object.entries(seen).filter(([id, date]) => Object.values(HINT_IDS).includes(id) && typeof date === 'string')),
  }
}
