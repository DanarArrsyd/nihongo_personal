export const MISTAKE_BOOK_SETTING_KEY = 'mistakeBook'
/** Correct answers in a row, after the last mistake, that take an item out of the book. */
export const FIX_STREAK = 2

export function toMistakeKey(itemType, itemId) {
  return `${itemType}:${itemId}`
}

function toTime(value) {
  const time = new Date(value).getTime()
  return Number.isNaN(time) ? null : time
}

/** Normalises the stored `mistakeBook` record: `{ dismissed: { [key]: ISO date } }`. */
export function readMistakeSettings(value) {
  const dismissed = value && typeof value === 'object' && value.dismissed && typeof value.dismissed === 'object'
    ? value.dismissed
    : {}
  return {
    dismissed: Object.fromEntries(Object.entries(dismissed).filter(([, date]) => toTime(date) !== null)),
  }
}

/**
 * Items answered wrong and not fixed yet, newest mistake first.
 * An item is fixed after FIX_STREAK correct answers in a row following its last
 * mistake, or when it was dismissed ("Sudah paham") after that mistake.
 */
export function buildMistakeBook(history = [], dismissed = {}) {
  const groups = new Map()
  for (const record of history) {
    if (!record?.itemType || !record.itemId || typeof record.result !== 'boolean') continue
    const time = toTime(record.timestamp)
    if (time === null) continue
    const key = toMistakeKey(record.itemType, record.itemId)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push({ ...record, time })
  }

  const entries = []
  for (const [key, records] of groups) {
    records.sort((left, right) => left.time - right.time)
    const wrong = records.filter((record) => !record.result)
    if (wrong.length === 0) continue
    const lastWrong = wrong[wrong.length - 1]
    const correctStreak = records.filter((record) => record.time > lastWrong.time && record.result).length
    if (correctStreak >= FIX_STREAK) continue
    const dismissedAt = toTime(dismissed[key])
    if (dismissedAt !== null && dismissedAt >= lastWrong.time) continue

    entries.push({
      correctStreak,
      itemId: lastWrong.itemId,
      itemType: lastWrong.itemType,
      key,
      lastWrong: {
        correctAnswer: lastWrong.correctAnswer,
        questionType: lastWrong.questionType,
        userAnswer: lastWrong.userAnswer,
      },
      lastWrongAt: new Date(lastWrong.time).toISOString(),
      wrongCount: wrong.length,
    })
  }

  return entries.sort((left, right) => right.lastWrongAt.localeCompare(left.lastWrongAt))
}

/** Number of entries per module, for the summary and filter chips. */
export function countByModule(entries) {
  return entries.reduce((counts, entry) => ({ ...counts, [entry.itemType]: (counts[entry.itemType] ?? 0) + 1 }), {})
}

/** Shows a stored answer as text; true/false answers become Benar/Salah. */
export function formatAnswer(value) {
  if (value === true) return 'Benar'
  if (value === false) return 'Salah'
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}
