import { getAllKana } from '../../kana/services/kanaData.js'
import { getGrammar } from '../../grammar/services/grammarData.js'
import { getKanji } from '../../kanji/services/kanjiData.js'
import { getVocabulary } from '../../vocabulary/services/vocabularyData.js'
import { createKanaQuiz } from '../../quiz/adapters/kanaQuizAdapter.js'
import { createGrammarPool, createKanjiPool, createVocabularyPool } from '../../quiz/adapters/mixedQuizAdapter.js'
import { shuffle } from '../../quiz/services/quizGeneration.js'
import { validateQuiz } from '../../quiz/services/questionValidation.js'
import { FIX_STREAK } from './mistakeBook.js'

export const MISTAKE_QUIZ_SIZE = 10

function idsFor(entries, itemType) {
  return entries.filter((entry) => entry.itemType === itemType).map((entry) => entry.itemId)
}

function kanaPool(entries, rng) {
  return ['hiragana', 'katakana'].flatMap((script) => {
    const targetIds = idsFor(entries, 'kana').filter((id) => id.startsWith(`${script}:`)).map((id) => id.slice(script.length + 1))
    if (targetIds.length === 0) return []
    return ['recognition', 'reverse'].flatMap((mode) => createKanaQuiz({
      count: targetIds.length,
      items: getAllKana(script),
      mode,
      rng,
      script,
      targetIds,
    }))
  })
}

function createPool(entries, rng) {
  const pools = [kanaPool(entries, rng)]
  const vocabulary = idsFor(entries, 'vocabulary')
  const kanji = idsFor(entries, 'kanji')
  const grammar = idsFor(entries, 'grammar')
  if (vocabulary.length) pools.push(createVocabularyPool(getVocabulary(), rng, vocabulary))
  if (kanji.length) pools.push(createKanjiPool(getKanji(), rng, kanji))
  if (grammar.length) pools.push(createGrammarPool(getGrammar(), rng, grammar))
  return pools.flat()
}

/**
 * Questions about mistake-book items only: two per item (enough to fix it), at most 10.
 * Each item is asked once before any item gets a second question; distractors come from the whole module.
 */
export function createMistakeQuiz(entries, { rng = Math.random, size } = {}) {
  if (!Array.isArray(entries) || entries.length === 0) return []
  const limit = size ?? Math.min(MISTAKE_QUIZ_SIZE, entries.length * FIX_STREAK)
  const pool = shuffle(createPool(entries, rng), rng)
  const firstPerItem = new Map()
  for (const question of pool) {
    const key = `${question.source.module}:${question.source.itemId}`
    if (!firstPerItem.has(key)) firstPerItem.set(key, question)
  }
  const primary = [...firstPerItem.values()]
  const extra = pool.filter((question) => !primary.includes(question))
  const questions = shuffle(
    [...primary, ...extra].slice(0, limit).map((question, index) => ({ ...question, id: `mistakes-${index}-${question.id.replaceAll(':', '-')}` })),
    rng,
  )
  return validateQuiz(questions).valid ? questions : []
}
