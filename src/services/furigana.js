const KANJI_RUN = /[㐀-䶿一-鿿々〆ヶ]+/gu
const KANA_ONLY = /^[ぁ-ゖァ-ヺー]+$/u

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function splitRuns(japanese) {
  const runs = []
  let last = 0
  for (const match of japanese.matchAll(KANJI_RUN)) {
    if (match.index > last) runs.push({ text: japanese.slice(last, match.index), kanji: false })
    runs.push({ text: match[0], kanji: true })
    last = match.index + match[0].length
  }
  if (last < japanese.length) runs.push({ text: japanese.slice(last), kanji: false })
  return runs
}

function matchRuns(runs, reading, quantifier) {
  const pattern = runs.map((run) => (run.kanji ? `(.${quantifier})` : escapeRegExp(run.text))).join('')
  const match = new RegExp(`^${pattern}$`, 'u').exec(reading)
  return match ? match.slice(1) : null
}

/**
 * Splits a sentence into plain text and kanji runs with their reading, using the
 * sentence's full kana reading. Returns null when the split is not certain
 * (no match, or more than one way to split), so callers can fall back to the
 * reading on its own line.
 */
export function alignFurigana(japanese, reading) {
  if (typeof japanese !== 'string' || typeof reading !== 'string' || !japanese || !reading) return null
  const runs = splitRuns(japanese)
  if (!runs.some((run) => run.kanji)) return null
  const shortest = matchRuns(runs, reading, '+?')
  const longest = matchRuns(runs, reading, '+')
  if (!shortest || !longest || shortest.join('|') !== longest.join('|')) return null
  if (!shortest.every((part) => KANA_ONLY.test(part))) return null

  let groupIndex = 0
  return runs.map((run) => (run.kanji ? { text: run.text, ruby: shortest[groupIndex++] } : { text: run.text }))
}
